<?php

namespace App\Models\Frontend;

use CodeIgniter\Model;

/**
 * ProductoModel — Modelo principal del cliente.
 * Gestiona productos, carrito, órdenes, pagos y seguimiento.
 *
 * SEGURIDAD: Todos los queries usan bindings (?) — sin concatenación directa.
 */
class ProductoModel extends Model
{
    protected $db;

    public function __construct()
    {
        parent::__construct();
        $this->db = \Config\Database::connect();
    }

    // ─── Webhook: actualizar status de pago por Conekta ──────────────────────

    public function updateStatus(string $order, int $status): void
    {
        $this->db->query("UPDATE pagos  SET statusPago  = ? WHERE numeroOrden = ?", [$status, $order]);
        $this->db->query("UPDATE compra SET statusEnvio = 1, baucher = 'conektafb.png' WHERE numeroOrden = ?", [$order]);
    }

    // ─── Catálogo de productos ────────────────────────────────────────────────

    public function getProducts(): array
    {
        return $this->db->query(
            "SELECT productos.*, GROUP_CONCAT(imagenes.imagen SEPARATOR ',') AS imagenes
             FROM productos
             INNER JOIN imagenes ON productos.id_producto = imagenes.producto
             WHERE productos.publicar = 'si'
             GROUP BY id_producto
             ORDER BY productos.posicion_app, productos.id_producto"
        )->getResultArray();
    }

    public function getProductsId(int $id): ?object
    {
        return $this->db->query(
            "SELECT productos.*, GROUP_CONCAT(imagenes.imagen SEPARATOR ',') AS imagenes
             FROM productos
             INNER JOIN imagenes ON productos.id_producto = imagenes.producto
             WHERE productos.id_producto = ?
             GROUP BY id_producto",
            [$id]
        )->getRow();
    }

    /** Último id de compra (para generar número de orden) */
    public function getId(): ?object
    {
        return $this->db->query(
            "SELECT id_compra FROM compra ORDER BY id_compra DESC LIMIT 1"
        )->getRow();
    }

    // ─── Horarios de entrega ──────────────────────────────────────────────────

    public function getDeliveryTimes(): array
    {
        return $this->db->query(
            "SELECT id_horario, horaInicio, horaFin, grupo, activo, ubicacion, costoEnvio
             FROM horario_entrega
             WHERE activo = 1
             ORDER BY grupo, STR_TO_DATE(horaInicio, '%H:%i')"
        )->getResultArray();
    }

    // ─── Guardar compras (4 tipos de entrega) ─────────────────────────────────

    /**
     * Tipo 1 — Todos los productos a domicilio (una dirección).
     */
    public function saveShopping1(array $data): array
    {
        $orden = session()->get('registerOrden') ?: $data['orden'];

        // Separar el último ítem (lleva costoEnvio)
        $dni      = array_pop($data['idProducto']);
        $cantidad = array_pop($data['cantidad']);

        $this->db->transBegin();

        // Insertar todos menos el último (costoEnvio = 0)
        foreach ($data['idProducto'] as $i => $idProd) {
            $this->db->query(
                "INSERT INTO compra VALUES(null,?,?,?,?,?,?,?,?,?,?,?,?,0,?,?,'domicilio',0,0,0,?,?,?,0,?,?)",
                [$orden, $idProd, $data['cantidad'][$i], $data['diaEntrega'], $data['horaEntrega'],
                 $data['hourEntregaSpecial'], $data['cliente'], $data['telefono'], $data['personaEntregar'],
                 $data['telefonoPersonaEntrega'], $data['nota'], $data['direccion'],
                 $data['geolocalizacion'], $data['descripcionDomicilio'],
                 $data['fecha_registro'], $data['confirmacionDomicilio'], $data['detalleExteriorDomicilio'],
                 $data['file'], $data['mailCliente']]
            );
        }

        // Insertar el último ítem (con costoEnvio)
        $this->db->query(
            "INSERT INTO compra VALUES(null,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'domicilio',0,0,0,?,?,?,0,?,?)",
            [$orden, $dni, $cantidad, $data['diaEntrega'], $data['horaEntrega'],
             $data['hourEntregaSpecial'], $data['cliente'], $data['telefono'], $data['personaEntregar'],
             $data['telefonoPersonaEntrega'], $data['nota'], $data['direccion'], $data['costoEnvio'],
             $data['geolocalizacion'], $data['descripcionDomicilio'],
             $data['fecha_registro'], $data['confirmacionDomicilio'], $data['detalleExteriorDomicilio'],
             $data['file'], $data['mailCliente']]
        );

        return $this->_commitAndReturn($orden);
    }

    /**
     * Tipo 2 — Todos los productos para recoger en tienda (Marías).
     */
    public function saveShopping2(array $data): array
    {
        $orden = session()->get('registerOrden') ?: $data['orden'];

        $this->db->transBegin();

        foreach ($data['idProducto'] as $i => $idProd) {
            $this->db->query(
                "INSERT INTO compra VALUES(null,?,?,?,?,?,'0',?,?,0,0,0,0,0,0,0,'marias',0,0,0,?,?,null,0,?,?)",
                [$orden, $idProd, $data['cantidad'][$i], $data['diaEntrega'], $data['horaEntrega'],
                 $data['cliente'], $data['telefono'],
                 $data['fecha_registro'], $data['confirmacionDomicilio'],
                 $data['file'], $data['mailCliente']]
            );
        }

        return $this->_commitAndReturn($orden);
    }

    /**
     * Tipo 3 — Un producto a domicilio (entrega individual).
     */
    public function saveShopping3(array $data): array
    {
        if (session()->get('registerOrden')) {
            $orden = session()->get('registerOrden');
        } else {
            session()->set('registerOrden', $data['orden']);
            $orden = $data['orden'];
        }

        $ok = $this->db->query(
            "INSERT INTO compra VALUES(null,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'domicilio',0,0,0,?,?,?,0,?,?)",
            [$orden, $data['idProducto'], $data['cantidad'], $data['diaEntrega'], $data['horaEntrega'],
             $data['hourEntregaSpecial'], $data['cliente'], $data['telefono'], $data['personaEntregar'],
             $data['telefonoPersonaEntrega'], $data['nota'], $data['direccion'], $data['costoEnvio'],
             $data['geolocalizacion'], $data['descripcionDomicilio'],
             $data['fecha_registro'], $data['confirmacionDomicilio'], $data['detalleExteriorDomicilio'],
             $data['file'], $data['mailCliente']]
        );

        return $ok
            ? ['status' => 'success', 'numOrden' => $orden]
            : ['status' => 'error',   'numOrden' => $orden];
    }

    /**
     * Tipo 4 — Un producto para recoger en tienda (Marías individual).
     */
    public function saveShopping4(array $data): array
    {
        if (session()->get('registerOrden')) {
            $orden = session()->get('registerOrden');
        } else {
            session()->set('registerOrden', $data['orden']);
            $orden = $data['orden'];
        }

        $ok = $this->db->query(
            "INSERT INTO compra VALUES(null,?,?,?,?,?,'0',?,?,0,0,0,0,0,0,0,'marias',0,0,0,?,?,null,0,?,?)",
            [$orden, $data['idProducto'], $data['cantidad'], $data['diaEntrega'], $data['horaEntrega'],
             $data['cliente'], $data['telefono'],
             $data['fecha_registro'], $data['confirmacionDomicilio'],
             $data['file'], $data['mailCliente']]
        );

        return $ok
            ? ['status' => 'success', 'numOrden' => $orden]
            : ['status' => 'error',   'numOrden' => $orden];
    }

    // ─── Resumen de compra ────────────────────────────────────────────────────

    /** Resumen para el cliente (paso 3) */
    public function getProductResumeCustomer(string $id): array
    {
        return $this->db->query(
            "SELECT compra.numeroOrden, productos.nombre, productos.precio, cantidad,
             (productos.precio * cantidad) AS subtotal, imagenes.imagen,
             horaEntrega, horaEntregaEspecial, costoEnvio, productos.modelo,
             tipoEntrega, diaEntrega, statusEnvio, baucher, compra.confirmarDomicilio
             FROM compra
             INNER JOIN productos ON compra.producto = productos.id_producto
             INNER JOIN imagenes  ON productos.id_producto = imagenes.producto
             WHERE compra.numeroOrden = ?
             GROUP BY modelo",
            [$id]
        )->getResultArray();
    }

    /** Resumen completo con pago (paso 4, seguimiento) */
    public function getProductResume(string $id): array
    {
        return $this->db->query(
            "SELECT compra.numeroOrden, productos.nombre, productos.precio, cantidad,
             (productos.precio * cantidad) AS subtotal, imagenes.imagen,
             horaEntrega, horaEntregaEspecial, costoEnvio, productos.modelo,
             tipoEntrega, diaEntrega, statusEnvio, baucher,
             pagos.statusPago, compra.confirmarDomicilio, compra.geolocalizacion, pagos.conekta_id
             FROM compra
             INNER JOIN productos ON compra.producto = productos.id_producto
             INNER JOIN imagenes  ON productos.id_producto = imagenes.producto
             INNER JOIN pagos     ON compra.numeroOrden = pagos.numeroOrden
             WHERE compra.numeroOrden = ?
             GROUP BY modelo",
            [$id]
        )->getResultArray();
    }

    /** Evidencia fotográfica del envío */
    public function mGetEvidence(string $orden): array
    {
        return $this->db->query(
            "SELECT fotografia, fecha FROM evidencias WHERE noOrden = ?",
            [$orden]
        )->getResultArray();
    }

    /** Detalle de un ítem del pedido */
    public function getDetail(array $data): ?object
    {
        return $this->db->query(
            "SELECT compra.numeroOrden, productos.nombre, productos.precio, cantidad,
             (productos.precio * cantidad) AS subtotal, imagenes.imagen,
             horaEntrega, horaEntregaEspecial, costoEnvio, productos.modelo,
             tipoEntrega, diaEntrega, statusEnvio, baucher,
             pagos.statusPago, pagos.tipoPago, compra.direccion, compra.caracteristicasDomicilio
             FROM compra
             INNER JOIN productos ON compra.producto = productos.id_producto
             INNER JOIN imagenes  ON productos.id_producto = imagenes.producto
             INNER JOIN pagos     ON compra.numeroOrden = pagos.numeroOrden
             WHERE compra.numeroOrden = ? AND modelo = ?
             GROUP BY modelo",
            [$data['orden'], $data['model']]
        )->getRow();
    }

    // ─── Pago ─────────────────────────────────────────────────────────────────

    /** Verificar si ya existe un registro de pago para la orden */
    public function mConsultExistPay(string $orden): int
    {
        return $this->db->query(
            "SELECT numeroOrden FROM pagos WHERE numeroOrden = ?",
            [$orden]
        )->getNumRows();
    }

    /** Datos del cliente para calcular el total */
    public function getPaymentData(string $orden): ?object
    {
        return $this->db->query(
            "SELECT numeroOrden,
             SUM((compra.cantidad * productos.precio)) AS costoProducto,
             SUM(compra.costoEnvio) AS costoEnvio,
             SUM((compra.cantidad * productos.precio)) + SUM(compra.costoEnvio) AS subtotal,
             compra.mailCliente AS email,
             compra.nombreCliente AS cliente
             FROM compra
             INNER JOIN productos ON compra.producto = productos.id_producto
             WHERE numeroOrden = ?
             GROUP BY numeroOrden",
            [$orden]
        )->getRow();
    }

    /** Registrar el pago en la tabla pagos */
    public function registerPay(array $data): bool
    {
        $this->db->transBegin();

        $this->db->query(
            "INSERT INTO pagos(id_pago,numeroOrden,montoPago,tipoPago,statusPago,nota,fechaPago,conekta_id)
             VALUES(null,?,?,'0','0','0',?,?)",
            [$data['orden'], $data['subtotal'], $data['fecha'], $data['conektaId']]
        );

        $this->db->query(
            "UPDATE compra SET statusRegistro = '1' WHERE numeroOrden = ?",
            [$data['orden']]
        );

        if ($this->db->transStatus() === false) {
            $this->db->transRollback();
            return false;
        }
        $this->db->transCommit();
        return true;
    }

    /** Actualizar pago tras callback de Conekta */
    public function updatePayment(string $dni): string
    {
        $this->db->transBegin();

        $this->db->query(
            "UPDATE compra com
             INNER JOIN pagos pag ON com.numeroOrden = pag.numeroOrden
             SET com.statusEnvio = '1', pag.statusPago = '1'
             WHERE com.numeroOrden = ?",
            [$dni]
        );

        if ($this->db->transStatus() === false) {
            $this->db->transRollback();
            return 'error';
        }
        $this->db->transCommit();
        return 'success';
    }

    /** Obtener cantidad total de productos comprados por orden */
    public function mTotalPurchaseProduct(string $orden, int $status): array
    {
        return $this->db->query(
            "SELECT id_compra, numeroOrden, producto, cantidad, productos.almacen
             FROM compra
             INNER JOIN productos ON compra.producto = productos.id_producto
             WHERE numeroOrden = ?",
            [$orden]
        )->getResultArray();
    }

    // ─── Seguimiento del cliente ──────────────────────────────────────────────

    public function validarSeguimiento(string $id): array
    {
        $query = $this->db->query(
            "SELECT numeroOrden, statusRegistro FROM compra WHERE numeroOrden = ? LIMIT 1",
            [$id]
        );

        if ($query->getNumRows() > 0) {
            return ['login' => true, 'data' => $query->getRow()];
        }
        return ['login' => false];
    }

    public function dataClient(string $id): ?object
    {
        return $this->db->query(
            "SELECT numeroOrden, nombreCliente FROM compra WHERE numeroOrden = ? LIMIT 1",
            [$id]
        )->getRow();
    }

    /** Subir comprobante de pago (baucher) */
    public function uploadBaucher(array $data): string
    {
        $ok = $this->db->query(
            "UPDATE compra SET baucher = ? WHERE numeroOrden = ?",
            [$data['file'], $data['dni']]
        );
        return $ok ? 'success' : 'error';
    }

    // ─── Helper privado ───────────────────────────────────────────────────────

    private function _commitAndReturn(string $orden): array
    {
        if ($this->db->transStatus() === false) {
            $this->db->transRollback();
            return ['status' => 'error',   'numOrden' => $orden];
        }
        $this->db->transCommit();
        return ['status' => 'success', 'numOrden' => $orden];
    }
}
