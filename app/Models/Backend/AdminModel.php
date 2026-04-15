<?php

namespace App\Models\Backend;

use CodeIgniter\Model;

/**
 * AdminModel — Consultas del panel de administración.
 *
 * SEGURIDAD: Todos los queries usan bindings (?) en lugar de concatenación.
 */
class AdminModel extends Model
{
    protected $table = 'compra';
    protected $db;
    protected string $fecha;

    public function __construct()
    {
        parent::__construct();
        $this->db    = \Config\Database::connect();
        $this->fecha = date('Y-m-d H:i:s');
    }

    // ─── Estadísticas del dashboard ───────────────────────────────────────────

    public function statistic(): array
    {
        return [
            'pedidos'    => $this->db->query("SELECT COUNT(DISTINCT numeroOrden) AS pedidos FROM compra WHERE statusRegistro = '1'")->getRow(),
            'confirmados'=> $this->db->query("SELECT COUNT(DISTINCT pagos.numeroOrden) AS confirmados FROM compra INNER JOIN pagos ON compra.numeroOrden = pagos.numeroOrden")->getRow(),
            'entregados' => $this->db->query("SELECT COUNT(DISTINCT numeroOrden) AS entregados FROM compra WHERE statusEnvio = '3'")->getRow(),
            'ruta'       => $this->db->query("SELECT COUNT(DISTINCT numeroOrden) AS ruta FROM compra WHERE statusEnvio = '2'")->getRow(),
            'marias'     => $this->db->query("SELECT COUNT(DISTINCT compra.numeroOrden) AS marias FROM compra INNER JOIN pagos ON compra.numeroOrden = pagos.numeroOrden WHERE tipoEntrega = 'marias'")->getRow(),
            'domicilio'  => $this->db->query("SELECT COUNT(DISTINCT compra.numeroOrden) AS domicilio FROM compra INNER JOIN pagos ON compra.numeroOrden = pagos.numeroOrden WHERE tipoEntrega = 'domicilio'")->getRow(),
        ];
    }

    // ─── Consultas de compras ─────────────────────────────────────────────────

    private function _comprasQuery(string $extraWhere = ''): array
    {
        $sql = "SELECT 
                    GROUP_CONCAT(productos.modelo SEPARATOR '<br>') AS modelo,
                    GROUP_CONCAT(compra.cantidad  SEPARATOR '<br>') AS allBuy,
                    GROUP_CONCAT(compra.geolocalizacion SEPARATOR ';') AS location,
                    GROUP_CONCAT(compra.producto  SEPARATOR '<br>') AS productoID,
                    productos.nombre, compra.*,
                    pagos.montoPago, pagos.tipoPago, pagos.statusPago, pagos.fechaPago,
                    r.nombre chofer
                FROM compra
                INNER JOIN productos ON compra.producto = productos.id_producto
                INNER JOIN pagos     ON compra.numeroOrden = pagos.numeroOrden
                LEFT  JOIN entrega e ON compra.numeroOrden = e.orden
                LEFT  JOIN rutas r   ON e.ruta = r.id_rutas
                WHERE statusRegistro = '1' AND pagos.statusPago = '1'
                $extraWhere
                GROUP BY compra.numeroOrden";
        return $this->db->query($sql)->getResultArray();
    }

    public function obtenerCompras(): array              { return $this->_comprasQuery(); }
    public function obtenerComprasSinEntregar(): array   { return $this->_comprasQuery("AND compra.statusEnvio <> '3' AND r.nombre IS NULL"); }
    public function obtenerComprasRuta(): array          { return $this->_comprasQuery("AND compra.statusEnvio <> '3' AND r.nombre <> ''"); }
    public function obtenerComprasSinPagar(): array
    {
        $sql = "SELECT
                    GROUP_CONCAT(productos.modelo      SEPARATOR '<br>') AS modelo,
                    GROUP_CONCAT(compra.cantidad       SEPARATOR '<br>') AS allBuy,
                    GROUP_CONCAT(compra.geolocalizacion SEPARATOR ';')   AS location,
                    compra.*, pagos.montoPago, pagos.tipoPago, pagos.statusPago, pagos.fechaPago
                FROM compra
                INNER JOIN productos ON compra.producto = productos.id_producto
                INNER JOIN pagos     ON compra.numeroOrden = pagos.numeroOrden
                WHERE statusRegistro >= '0' AND pagos.statusPago != '1'
                GROUP BY compra.numeroOrden";
        return $this->db->query($sql)->getResultArray();
    }

    /** Obtiene detalle de una compra específica */
    public function getBuySpecific(array $data): ?object
    {
        return $this->db->query(
            "SELECT * FROM compra WHERE numeroOrden = ? AND producto = ?",
            [$data['orden'], $data['model']]
        )->getRow();
    }

    /** Cancelar (no eliminar) una orden */
    public function mDeleteItemBuy(string $numberOrder): bool
    {
        $this->db->transBegin();
        $this->db->query("UPDATE compra SET statusRegistro = 5 WHERE numeroOrden = ?", [$numberOrder]);
        $this->db->query("UPDATE pagos  SET statusPago     = 5 WHERE numeroOrden = ?", [$numberOrder]);
        if ($this->db->transStatus() === false) {
            $this->db->transRollback();
            return false;
        }
        $this->db->transCommit();
        return true;
    }

    /** Actualizar datos del cliente en la orden */
    public function updateDataClient(array $data): bool
    {
        return (bool) $this->db->query(
            "UPDATE compra SET diaEntrega = ?, horaEntrega = ?, nombreCliente = ?, telefonoCliente = ?, nota = ? WHERE numeroOrden = ?",
            [$data['deliverDay'], $data['deliverHour'], $data['nombre'], $data['phone'], $data['nota'], $data['orden']]
        );
    }

    /** Duplicar una orden con nuevo número */
    public function duplicaOrden(array $data): array
    {
        $orden = substr(('A' . substr($data['orden'], 6) . date('His')), 0, 9);

        $ok = $this->db->query(
            "INSERT INTO compra SELECT null, ?, producto, cantidad, ?, ?, horaEntregaEspecial,
             nombreCliente, telefonoCliente, personaEntrega, telefonoEntrega, nota, direccion,
             costoEnvio, geolocalizacion, caracteristicasDomicilio, tipoEntrega, statusEnvio,
             statusRegistro, baucher, fechaCaptura, confirmarDomicilio, detallesExteriorDomicilio,
             0, imagenDireccion FROM compra WHERE numeroOrden = ?",
            [$orden, $data['diaEntrega'], $data['horaEntrega'], $data['orden']]
        );

        if ($ok) {
            $this->db->query("INSERT INTO pagos SELECT null, ?, montoPago, tipoPago, statusPago, nota, fechaPago FROM pagos WHERE numeroOrden = ?", [$orden, $data['orden']]);
            $this->db->query("UPDATE compra SET statusRegistro = 5 WHERE numeroOrden = ?", [$data['orden']]);
            $this->db->query("UPDATE pagos  SET statusPago     = 5 WHERE numeroOrden = ?", [$data['orden']]);
            return ['status' => 'success', 'numOrden' => $orden];
        }
        return ['status' => 'error', 'numOrden' => $data['orden']];
    }

    // ─── Productos ────────────────────────────────────────────────────────────

    public function getProducts(): array
    {
        return $this->db->query(
            "SELECT productos.*, GROUP_CONCAT(imagenes.imagen SEPARATOR ',') AS imagenes,
             GROUP_CONCAT(imagenes.id_imagenes SEPARATOR ',') AS id_imagenes
             FROM productos INNER JOIN imagenes ON productos.id_producto = imagenes.producto
             GROUP BY id_producto"
        )->getResultArray();
    }

    public function getProductsId(int $id): array
    {
        return $this->db->query(
            "SELECT productos.*, GROUP_CONCAT(imagenes.imagen SEPARATOR ',') AS imagenes,
             GROUP_CONCAT(imagenes.id_imagenes SEPARATOR ',') AS id_imagenes
             FROM productos INNER JOIN imagenes ON productos.id_producto = imagenes.producto
             WHERE productos.id_producto = ? GROUP BY id_producto",
            [$id]
        )->getResultArray();
    }

    public function insertProducts(array $data): array
    {
        $this->db->transBegin();
        $this->db->query(
            "INSERT INTO productos(id_producto,descripcion,nombre,modelo,precio,publicar,almacen) VALUES(null,?,?,?,?,?,?)",
            [$data['description'], $data['name'], $data['model'], $data['price'], $data['public'], $data['almacen']]
        );
        $id = $this->db->insertID();
        foreach ($data['imagen'] as $img) {
            $this->db->query("INSERT INTO imagenes(id_imagenes,producto,imagen,fecha) VALUES(NULL,?,?,?)", [$id, $img, $this->fecha]);
        }
        if ($this->db->transStatus() === false) {
            $this->db->transRollback();
            return ['status' => 'error'];
        }
        $this->db->transCommit();
        return ['status' => 'success', 'idInsert' => $id];
    }

    public function updateProducts(array $data): bool
    {
        return (bool) $this->db->query(
            "UPDATE productos SET descripcion=?,nombre=?,modelo=?,precio=?,publicar=?,almacen=? WHERE id_producto=?",
            [$data['description'], $data['name'], $data['model'], $data['price'], $data['public'], $data['almacen'], $data['dni']]
        );
    }

    public function mAddNewPicture(int $dni, array $picture): array
    {
        $this->db->transBegin();
        $ids = [];
        foreach ($picture['imagen'] as $img) {
            $this->db->query("INSERT INTO imagenes(id_imagenes,producto,imagen,fecha) VALUES(NULL,?,?,?)", [$dni, $img, $this->fecha]);
            $ids[] = $this->db->insertID();
        }
        if ($this->db->transStatus() === false) {
            $this->db->transRollback();
            return ['status' => 'error'];
        }
        $this->db->transCommit();
        return ['status' => 'success', 'picture' => $picture['imagen'], 'idInsert' => $ids];
    }

    public function dropPictureProduct(int $dni): bool
    {
        return (bool) $this->db->query("DELETE FROM imagenes WHERE id_imagenes = ?", [$dni]);
    }

    public function dropProduct(int $id): bool
    {
        return (bool) $this->db->query("DELETE FROM productos WHERE id_producto = ?", [$id]);
    }

    // ─── Pagos ────────────────────────────────────────────────────────────────

    public function obtenerPagos(): array
    {
        return $this->db->query(
            "SELECT compra.numeroOrden, diaEntrega, horaEntrega, horaEntregaEspecial, nombreCliente,
             telefonoCliente, montoPago, tipoPago, statusPago, statusEnvio, pagos.nota, fechaPago, baucher
             FROM compra INNER JOIN pagos ON compra.numeroOrden = pagos.numeroOrden GROUP BY compra.numeroOrden"
        )->getResultArray();
    }

    public function updatePay(array $data, array $cuantity): bool
    {
        $this->db->transBegin();

        foreach ($cuantity as $item) {
            $this->db->query(
                "UPDATE productos SET almacen = (almacen - ?) WHERE id_producto = ?",
                [$item['cantidad'], $item['producto']]
            );
        }

        $this->db->query("UPDATE pagos  SET statusPago = ? WHERE numeroOrden = ?", [$data['status'], $data['noOrden']]);
        $this->db->query("UPDATE compra SET statusEnvio = '1' WHERE numeroOrden = ?", [$data['noOrden']]);

        // Actualizar pendientes (inventario de producción)
        $items = $this->db->query(
            "SELECT inprod.id_item, sum(inicio.cantidad * inprod.cantidad) sumacantidad, inicio.diaEntrega, inicio.horaEntrega
             FROM (SELECT com.diaEntrega, com.producto, sum(com.cantidad) cantidad, com.horaEntrega
                   FROM compra com, productos prod WHERE com.producto = prod.id_producto AND com.numeroOrden = ? GROUP BY com.producto) inicio
             INNER JOIN ingrediente_producto inprod ON inicio.producto = inprod.id_producto
             LEFT  JOIN inventario inv ON inprod.id_item = inv.id_item AND inv.ingrediente = 0
             GROUP BY inprod.id_item",
            [$data['noOrden']]
        )->getResultArray();

        foreach ($items as $item) {
            $count = $this->db->query(
                "SELECT COUNT(id_item) num FROM pendiente WHERE id_item = ? AND diaEntrega = ? AND horaEntrega = ?",
                [$item['id_item'], $item['diaEntrega'], $item['horaEntrega']]
            )->getRow();

            if ((int)$count->num === 0) {
                $this->db->query("INSERT INTO pendiente (id_item, cantidad, diaEntrega, horaEntrega) VALUES(?,?,?,?)",
                    [$item['id_item'], $item['sumacantidad'], $item['diaEntrega'], $item['horaEntrega']]);
            } else {
                $this->db->query("UPDATE pendiente SET cantidad = cantidad + ? WHERE id_item = ? AND diaEntrega = ? AND horaEntrega = ?",
                    [$item['sumacantidad'], $item['id_item'], $item['diaEntrega'], $item['horaEntrega']]);
            }
        }

        if ($this->db->transStatus() === false) {
            $this->db->transRollback();
            return false;
        }
        $this->db->transCommit();
        return true;
    }

    // ─── Pedidos incompletos ──────────────────────────────────────────────────

    public function getBuyIncompleted(): array
    {
        return $this->db->query(
            "SELECT id_compra, numeroOrden, nombreCliente, telefonoCliente,
             GROUP_CONCAT(productos.modelo SEPARATOR ',') AS modelo,
             diaEntrega, SUM((compra.cantidad * productos.precio)) + SUM(compra.costoEnvio) AS subtotal, fechaCaptura
             FROM compra INNER JOIN productos ON compra.producto = productos.id_producto
             WHERE statusRegistro = '0' GROUP BY numeroOrden"
        )->getResultArray();
    }

    public function mFreePayment(array $data): bool
    {
        $this->db->transBegin();
        $this->db->query("INSERT INTO pagos(id_pago,numeroOrden,montoPago,tipoPago,statusPago,nota,fechaPago) VALUES(NULL,?,?,'0','0','0',?)",
            [$data['dni'], $data['subtotal'], $this->fecha]);
        $this->db->query("UPDATE compra SET statusRegistro = '1' WHERE numeroOrden = ?", [$data['dni']]);
        if ($this->db->transStatus() === false) { $this->db->transRollback(); return false; }
        $this->db->transCommit();
        return true;
    }

    public function mDropBuyIncompleted(string $noOrden): bool
    {
        return (bool) $this->db->query("DELETE FROM compra WHERE numeroOrden = ?", [$noOrden]);
    }

    // ─── Usuarios ─────────────────────────────────────────────────────────────

    public function mGetUsers(): array
    {
        return $this->db->query("SELECT * FROM usuarios")->getResultArray();
    }

    public function mAddUser(array $data): bool
    {
        // SEGURIDAD: hashear contraseña al crear usuario
        $hashedPass = password_hash($data['pass'], PASSWORD_DEFAULT);
        return (bool) $this->db->query(
            "INSERT INTO usuarios(id_user,tipo_usuario,nombre,apellido_pat,apellido_mat,email,telefono,contraseña) VALUES(NULL,?,?,?,?,?,?,?)",
            [$data['typeUser'], $data['name'], $data['firstName'], $data['lastName'], $data['email'], $data['phone'], $hashedPass]
        );
    }

    public function mUpdateUser(array $data): bool
    {
        $hashedPass = password_hash($data['pass'], PASSWORD_DEFAULT);
        return (bool) $this->db->query(
            "UPDATE usuarios SET tipo_usuario=?,nombre=?,apellido_pat=?,apellido_mat=?,email=?,telefono=?,contraseña=? WHERE id_user=?",
            [$data['typeUser'], $data['name'], $data['firstName'], $data['lastName'], $data['email'], $data['phone'], $hashedPass, $data['dni']]
        );
    }

    // ─── Rutas ────────────────────────────────────────────────────────────────

    public function getUserDriver(): array
    {
        return $this->db->query("SELECT * FROM usuarios WHERE tipo_usuario = 'Chofer'")->getResultArray();
    }

    public function addRoute(array $data): array
    {
        $ok = $this->db->query(
            "INSERT INTO rutas(id_rutas,chofer,nombre,ubicacion,nota) VALUES(null,?,?,?,?)",
            [$data['chofer'], $data['nameRoute'], $data['location'], $data['note']]
        );
        if ($ok) {
            $id       = $this->db->insertID();
            $response = $this->db->query("SELECT rutas.*, usuarios.nombre AS user, usuarios.apellido_pat, usuarios.apellido_mat FROM rutas INNER JOIN usuarios ON rutas.chofer = usuarios.id_user WHERE id_rutas = ?", [$id])->getRow();
            return ['status' => 'success', 'idRegister' => $id, 'response' => $response];
        }
        return ['status' => 'error', 'idRegister' => 0];
    }

    public function getRoute(): array
    {
        return $this->db->query("SELECT rutas.*, usuarios.nombre AS user, usuarios.apellido_pat, usuarios.apellido_mat FROM rutas INNER JOIN usuarios ON rutas.chofer = usuarios.id_user")->getResultArray();
    }

    public function mListDeliver(): array
    {
        return $this->db->query(
            "SELECT id_compra, compra.numeroOrden, diaEntrega, horaEntrega, horaEntregaEspecial,
             nombreCliente, telefonoCliente, direccion, geolocalizacion, entrega.*,
             rutas.nombre AS nombreRuta, pagos.statusPago
             FROM compra
             LEFT  JOIN entrega ON compra.numeroOrden = entrega.orden
             LEFT  JOIN rutas   ON entrega.ruta = rutas.id_rutas
             INNER JOIN pagos   ON compra.numeroOrden = pagos.numeroOrden
             WHERE tipoEntrega = 'domicilio' AND pagos.statusPago = '1'
             GROUP BY compra.numeroOrden"
        )->getResultArray();
    }

    public function insertDeliver(array $data): array
    {
        $this->db->transBegin();
        foreach ($data['order'] as $order) {
            $this->db->query("INSERT INTO entrega(id_entrega,ruta,orden) VALUES(NULL,?,?)", [$data['rute'], $order]);
        }
        if ($this->db->transStatus() === false) { $this->db->transRollback(); return ['status' => 'error']; }
        $this->db->transCommit();
        return ['status' => 'success'];
    }

    public function mActiveEntrega(string $order): bool
    {
        return (bool) $this->db->query("UPDATE compra SET statusEnvio = '3' WHERE numeroOrden = ?", [$order]);
    }

    public function removeDeliveryAssignment(int $id): bool
    {
        return (bool) $this->db->query("DELETE FROM entrega WHERE id_entrega = ?", [$id]);
    }

    // ─── Horarios de entrega ──────────────────────────────────────────────────

    public function getDeliveryTimes(): array
    {
        return $this->db->query("SELECT id_horario, horaInicio, horaFin, grupo, activo, ubicacion, costoEnvio FROM horario_entrega ORDER BY grupo, STR_TO_DATE(horaInicio, '%H:%i')")->getResultArray();
    }

    public function insertDeliveryTime(array $data): bool
    {
        return (bool) $this->db->query(
            "INSERT INTO horario_entrega(horaInicio, horaFin, grupo, activo, ubicacion, costoEnvio) VALUES(?,?,?,?,?,?)",
            [$data['startTime'], $data['endTime'], $data['group'], $data['active'], $data['location'], $data['deliveryCost']]
        );
    }

    public function updateDeliveryTime(array $data): bool
    {
        return (bool) $this->db->query(
            "UPDATE horario_entrega SET horaInicio=?, horaFin=?, grupo=?, activo=?, ubicacion=?, costoEnvio=? WHERE id_horario=?",
            [$data['startTime'], $data['endTime'], $data['group'], $data['active'], $data['location'], $data['deliveryCost'], $data['id']]
        );
    }

    public function deleteDeliveryTime(array $data): bool
    {
        return (bool) $this->db->query("DELETE FROM horario_entrega WHERE id_horario = ?", [$data['id']]);
    }

    // ─── Mapa completo ────────────────────────────────────────────────────────

    public function getAllDeliveriesToFullMap(): array
    {
        return $this->db->query(
            "SELECT entrega.ruta, compra.numeroOrden, compra.producto, compra.cantidad,
             compra.diaEntrega, compra.horaEntrega, compra.nombreCliente, compra.telefonoCliente,
             compra.direccion, compra.geolocalizacion, compra.caracteristicasDomicilio, compra.statusEnvio,
             usuarios.nombre repartidorNombre, usuarios.email repartidorEmail
             FROM entrega
             INNER JOIN compra   ON entrega.orden = compra.numeroOrden
             INNER JOIN rutas    ON entrega.ruta  = rutas.id_rutas
             INNER JOIN usuarios ON rutas.chofer  = usuarios.id_user
             GROUP BY numeroOrden ORDER BY STR_TO_DATE(compra.diaEntrega, '%Y-%m-%d') ASC"
        )->getResultArray();
    }

    // ─── Ordenamiento de productos ────────────────────────────────────────────

    public function getProductsSorted(): array
    {
        // Se evita la VIEW products_single_image (definer ev3server ya no existe).
        // Se obtiene la primera imagen de cada producto directamente desde imagenes.
        return $this->db->query(
            "SELECT prod.id_producto, prod.nombre, prod.modelo, prod.posicion_app AS orden,
                    (SELECT img.imagen FROM imagenes img
                     WHERE img.producto = prod.id_producto
                     ORDER BY img.id_imagenes ASC LIMIT 1) AS imagen
             FROM productos prod
             WHERE prod.publicar = 'si'
             ORDER BY prod.posicion_app, prod.id_producto"
        )->getResultArray();
    }

    public function updateSortedProducts(array $sortedProducts): bool
    {
        $this->db->transBegin();
        try {
            foreach ($sortedProducts as $product) {
                $this->db->query("UPDATE productos SET posicion_app = ? WHERE id_producto = ?", [$product['order'], $product['id']]);
            }
            $this->db->transCommit();
            return true;
        } catch (\Exception $e) {
            $this->db->transRollback();
            return false;
        }
    }

    // ─── Unidades de medida ───────────────────────────────────────────────────

    public function mGetUnidadMedida(): array  { return $this->db->query("SELECT * FROM cat_udm ORDER BY descripcion")->getResultArray(); }
    public function getUnidadMedida(): array    { return $this->db->query("SELECT * FROM cat_udm WHERE activo = 1 ORDER BY descripcion")->getResultArray(); }

    public function mAddUnidadMedida(array $data): bool
    {
        return (bool) $this->db->query("INSERT INTO cat_udm(clave, descripcion) VALUES(?,?)", [$data['clave'], $data['descripcion']]);
    }

    public function mUpdateUnidadMedida(array $data): bool
    {
        return (bool) $this->db->query("UPDATE cat_udm SET clave=?, descripcion=?, activo=? WHERE id_udm=?",
            [$data['clave'], $data['descripcion'], $data['activo'], $data['idUDM']]);
    }

    // ─── Inventario ───────────────────────────────────────────────────────────

    public function mGetInventario(): array
    {
        return $this->db->query(
            "SELECT inv.id_udm, inv.id_item, inv.descripcion, udm.descripcion AS udm,
             inv.cantidad_fisica, inv.cantidad_logica, inv.maximo, inv.minimo,
             inv.detalle_prepara, inv.fecha_alta, inv.fecha_actualizacion,
             inv.ingrediente, inv.activo AS status,
             CASE WHEN inv.activo=1 THEN 'Activo' WHEN inv.activo=0 THEN 'Inactivo' END AS activo
             FROM inventario inv, cat_udm udm WHERE inv.id_udm = udm.id_udm ORDER BY inv.descripcion"
        )->getResultArray();
    }

    public function get_DetallesProducts(int $idproducto): array
    {
        return $this->db->query(
            "SELECT 
                ? AS id_producto,
                inv.id_item,
                inv.descripcion AS material,
                inprod.cantidad,
                inprod.activo
             FROM ingrediente_producto inprod
             INNER JOIN productos prod ON inprod.id_producto = prod.id_producto
             INNER JOIN inventario inv ON inprod.id_item = inv.id_item
             WHERE inprod.activo = 1 
             AND inprod.id_producto = ?",
            [$idproducto, $idproducto]
        )->getResultArray();
    }

    public function getIngInv($id_item): array
    {
        return $this->db->query(
            "SELECT * FROM inventario WHERE id_item = ?",
            [$id_item]
        )->getResultArray();
    }

    public function getInventario(): array
    {
        return $this->db->query("SELECT * FROM inventario WHERE activo = 1 ORDER BY descripcion")->getResultArray();
    }

    public function mAddInventario(array $data): bool
    {
        return (bool) $this->db->query(
            "INSERT INTO inventario(descripcion,cantidad_fisica,maximo,minimo,id_udm,ingrediente,detalle_prepara) VALUES(?,?,?,?,?,?,?)",
            [$data['descripcion'], $data['cantidad_fisica'], $data['maximo'], $data['minimo'], $data['id_udm'], $data['ingrediente'], $data['DetallePepara']]
        );
    }

    public function mUpdateInventario(array $data): bool
    {
        return (bool) $this->db->query(
            "UPDATE inventario SET descripcion=?,cantidad_fisica=?,activo=?,id_udm=?,maximo=?,minimo=?,ingrediente=?,detalle_prepara=?,fecha_actualizacion=NOW() WHERE id_item=?",
            [$data['descripcion'], $data['cantidad_fisica'], $data['activo'], $data['id_udm'], $data['maximo'], $data['minimo'], $data['ingrediente'], $data['DetallePepara'], $data['id_item']]
        );
    }

    // ─── Incidencias ──────────────────────────────────────────────────────────

    public function mGetIncidencia(): array
    {
        return $this->db->query(
            "SELECT inv.descripcion AS id_item, inci.detalles AS detalle, inci.cantidad, inci.fecha_alta
             FROM incidencia inci, inventario inv WHERE inci.id_item = inv.id_item ORDER BY inci.fecha_alta"
        )->getResultArray();
    }

    public function mAddIncidencia(array $data): bool
    {
        $this->db->query("INSERT INTO incidencia(id_item,detalles,cantidad) VALUES(?,?,?)", [$data['id_item'], $data['detalle'], $data['cantidad']]);
        return (bool) $this->db->query(
            "UPDATE inventario SET cantidad_logica = cantidad_fisica - ?, cantidad_fisica = cantidad_fisica - ? WHERE id_item = ?",
            [$data['cantidad'], $data['cantidad'], $data['id_item']]
        );
    }

    public function mUpdateIncidencia(array $data): bool
    {
        return (bool) $this->db->query(
            "UPDATE incidencia SET id_item=?,cantidad=?,activo=?,detalles=? WHERE id_incidencia=?",
            [$data['id_item'], $data['cantidad'], $data['activo'], $data['detalles'], $data['id_incidencia']]
        );
    }

    // ─── Ingredientes de productos ────────────────────────────────────────────

    public function mGetIngredienteProducto(): array
    {
        return $this->db->query(
            "SELECT prod.nombre AS producto, inv.descripcion AS material, inprod.cantidad,
             CASE WHEN inprod.activo=1 THEN 'Activo' WHEN inprod.activo=0 THEN 'Inactivo' END AS activo
             FROM ingrediente_producto inprod, productos prod, inventario inv
             WHERE inprod.id_producto = prod.id_producto AND inprod.id_item = inv.id_item
             ORDER BY prod.descripcion"
        )->getResultArray();
    }

    public function mAddIngredientes(array $data): bool
    {
        return (bool) $this->db->query("INSERT INTO ingrediente_producto(id_item,id_producto,cantidad) VALUES(?,?,?)",
            [$data['id_item'], $data['id_producto'], $data['cantidad']]);
    }

    public function mAddSubInv(array $data): bool
    {
        return (bool) $this->db->query("INSERT INTO subinventario(id_Item,cantidad,id_ItemIngrediente) VALUES(?,?,?)",
            [$data['idItem'], $data['cantidad'], $data['id_ItemIngrediente']]);
    }

    public function mDropDetalleProd(array $data): bool
    {
        return (bool) $this->db->query("DELETE FROM ingrediente_producto WHERE id_producto = ? AND id_item = ?",
            [$data['id_producto'], $data['id_item']]);
    }

    public function mDropSubInv(array $data): bool
    {
        return (bool) $this->db->query("DELETE FROM subinventario WHERE id_Item = ? AND id_ItemIngrediente = ?",
            [$data['id_item'], $data['id_ItemIngrediente']]);
    }

    // ─── Expirar / cancelar ───────────────────────────────────────────────────

    public function getExpira(): array
    {
        return $this->db->query(
            "SELECT com.numeroOrden, com.nombreCliente, com.telefonoCliente, com.fechaCaptura,
             prod.modelo, com.cantidad, prod.almacen, prod.precio
             FROM compra com, productos prod
             WHERE com.producto = prod.id_producto AND com.statusRegistro = 1
             AND com.baucher = '0' AND DATE_ADD(NOW(), INTERVAL 36 HOUR) > com.fechaCaptura"
        )->getResultArray();
    }

    public function mUpdatePedido(string $numberOrder): bool
    {
        return (bool) $this->db->query("UPDATE compra SET statusRegistro = 5 WHERE numeroOrden = ?", [$numberOrder]);
    }

    // ─── Descuento de inventario (usado por webhook) ──────────────────────────

    public function descontarInventarioPorOrden(int $idProducto, int $cantidad): void
    {
        $this->db->query("UPDATE productos SET almacen = (almacen - ?) WHERE id_producto = ?", [$cantidad, $idProducto]);
    }

    // ─── Materiales / reporte producción ─────────────────────────────────────

    public function mGetmaterualfull(): array
    {
        return $this->db->query(
            "SELECT inicio.producto id_producto, inicio.nombre producto, inicio.diaEntrega, img.imagen,
             IFNULL(GROUP_CONCAT(inprod.id_item SEPARATOR '<br>'),' ') id_item,
             inicio.cantidad cantidad,
             IFNULL(GROUP_CONCAT(inv.descripcion SEPARATOR '<br>'),'NO SE HA DADO DE ALTA') material,
             GROUP_CONCAT(inicio.cantidad * (IFNULL(inprod.cantidad,0)) SEPARATOR '<br>') sumacantidad
             FROM (SELECT prod.nombre, com.producto, sum(com.cantidad) cantidad, com.diaEntrega
                   FROM compra com, productos prod
                   WHERE com.producto = prod.id_producto AND com.statusRegistro < 3
                   AND com.diaEntrega > DATE_ADD(CURDATE(), INTERVAL -1 DAY) AND com.statusPreparacion = 0
                   GROUP BY com.producto, com.diaEntrega) inicio
             LEFT JOIN ingrediente_producto inprod ON inicio.producto = inprod.id_producto
             LEFT JOIN inventario inv ON inprod.id_item = inv.id_item AND inv.ingrediente = 0
             LEFT JOIN imagenes img ON inicio.producto = img.producto
             GROUP BY inicio.producto, inicio.diaEntrega"
        )->getResultArray();
    }

    /** Materiales pagados por horario */
    public function getMaterialPagadoByHour(string $startHour, string $endHour, string $tipoEntrega): array
    {
        $tipoWhere = ($tipoEntrega === 'domicilio') ? "AND com.tipoEntrega = 'domicilio'" : "AND com.tipoEntrega != 'domicilio'";
        return $this->db->query(
            "SELECT inicio.producto id_producto, inicio.nombre producto, inicio.diaEntrega, img.imagen, inicio.statusPago,
             IFNULL(GROUP_CONCAT(inprod.id_item SEPARATOR '<hr>'),' ') id_item,
             IFNULL(GROUP_CONCAT(CONCAT(inv.descripcion,' Cantidad: ',(inicio.cantidad*(IFNULL(inprod.cantidad,0)))) SEPARATOR '<hr>'),'NO SE HA DADO DE ALTA') ingrediente,
             IFNULL(GROUP_CONCAT(CONCAT('<tr><td>',inv.descripcion,' </td><td>',(inicio.cantidad*(IFNULL(inprod.cantidad,0))),'</td></tr>')),'NO SE HA DADO DE ALTA') materialtab,
             inicio.cantidad cantidad,
             IFNULL(GROUP_CONCAT(inv.descripcion SEPARATOR '<hr>'),'NO SE HA DADO DE ALTA') material,
             GROUP_CONCAT(inicio.cantidad*(IFNULL(inprod.cantidad,0)) SEPARATOR '<br>') sumacantidad
             FROM (SELECT prod.nombre, com.producto, sum(com.cantidad) cantidad, com.diaEntrega, pag.statusPago
                   FROM compra com, productos prod, pagos pag
                   WHERE com.producto = prod.id_producto AND com.statusRegistro < 3
                   AND com.diaEntrega > DATE_ADD(CURDATE(), INTERVAL -1 DAY) AND com.statusPreparacion = 0
                   AND com.horaEntrega BETWEEN ? AND ? AND com.numeroOrden = pag.numeroOrden
                   $tipoWhere GROUP BY com.producto, com.diaEntrega) inicio
             LEFT JOIN ingrediente_producto inprod ON inicio.producto = inprod.id_producto
             LEFT JOIN inventario inv ON inprod.id_item = inv.id_item AND inv.ingrediente = 0
             LEFT JOIN imagenes img ON inicio.producto = img.producto
             GROUP BY inicio.producto, inicio.diaEntrega",
            [$startHour, $endHour]
        )->getResultArray();
    }

    // ─── Cocina ───────────────────────────────────────────────────────────────

    public function getMaterialCocina(): array
    {
        return $this->db->query(
            "SELECT pd.*, inv.descripcion FROM pendiente pd
             INNER JOIN inventario inv ON pd.id_item = inv.id_item
             WHERE pd.cantidad > 0 ORDER BY pd.diaEntrega, pd.horaEntrega, inv.descripcion"
        )->getResultArray();
    }

    public function mUpdateMaterialCocina(array $data): bool
    {
        return (bool) $this->db->query(
            "UPDATE pendiente SET cantidad = cantidad - ? WHERE id_item = ? AND diaEntrega = ? AND horaEntrega = ?",
            [$data['cantidadUpdate'], $data['id_item'], $data['diaEntrega'], $data['horaEntrega']]
        );
    }

    public function mActivePrepado(string $order): bool
    {
        $this->db->query("UPDATE compra SET statusPreparacion = '1' WHERE numeroOrden = ?", [$order]);

        $items = $this->db->query(
            "SELECT inprod.id_item, sum(inicio.cantidad * inprod.cantidad) sumacantidad, inicio.diaEntrega, inicio.horaEntrega
             FROM (SELECT com.diaEntrega, com.producto, sum(com.cantidad) cantidad, com.horaEntrega
                   FROM compra com, productos prod WHERE com.producto = prod.id_producto AND com.numeroOrden = ? GROUP BY com.producto) inicio
             INNER JOIN ingrediente_producto inprod ON inicio.producto = inprod.id_producto
             LEFT  JOIN inventario inv ON inprod.id_item = inv.id_item AND inv.ingrediente = 0
             GROUP BY inprod.id_item",
            [$order]
        )->getResultArray();

        foreach ($items as $item) {
            $this->db->query("UPDATE inventario SET cantidad_logica = cantidad_fisica - ?, cantidad_fisica = cantidad_fisica - ? WHERE id_item = ?",
                [$item['sumacantidad'], $item['sumacantidad'], $item['id_item']]);
            $count = $this->db->query("SELECT COUNT(id_item) num FROM pendiente WHERE id_item = ? AND diaEntrega = ? AND horaEntrega = ?",
                [$item['id_item'], $item['diaEntrega'], $item['horaEntrega']])->getRow();
            if ((int)$count->num > 0) {
                $this->db->query("UPDATE pendiente SET cantidad = cantidad - ? WHERE id_item = ? AND diaEntrega = ? AND horaEntrega = ?",
                    [$item['sumacantidad'], $item['id_item'], $item['diaEntrega'], $item['horaEntrega']]);
            }
        }

        return true;
    }
}
