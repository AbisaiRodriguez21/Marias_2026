<?php

namespace App\Models\Frontend;

use CodeIgniter\Model;

/**
 * RutaModel — Consultas del módulo de repartidor.
 *
 * SEGURIDAD: Todos los queries usan bindings (?) — sin concatenación directa.
 */
class RutaModel extends Model
{
    protected $db;

    public function __construct()
    {
        parent::__construct();
        $this->db = \Config\Database::connect();
    }

    /** Datos del repartidor (nombre, ubicación, nota de ruta) */
    public function dataRepartidor(int $id): ?object
    {
        return $this->db->query(
            "SELECT nombre, ubicacion, nota FROM rutas WHERE chofer = ?",
            [$id]
        )->getRow();
    }

    /** Lista de entregas asignadas al repartidor, ordenadas por fecha y hora */
    public function getRoad(int $id): array
    {
        return $this->db->query(
            "SELECT entrega.ruta, compra.numeroOrden, compra.producto, compra.cantidad,
             compra.diaEntrega, compra.horaEntrega, compra.nombreCliente,
             compra.telefonoCliente, compra.direccion, compra.geolocalizacion,
             compra.caracteristicasDomicilio, compra.statusEnvio,
             usuarios.nombre, usuarios.email,
             evidencias.fotografia AS evidencia,
             imagenes.imagen
             FROM entrega
             INNER JOIN compra    ON entrega.orden    = compra.numeroOrden
             INNER JOIN imagenes  ON compra.producto  = imagenes.producto
             INNER JOIN rutas     ON entrega.ruta     = rutas.id_rutas
             INNER JOIN usuarios  ON rutas.chofer     = usuarios.id_user
             LEFT  JOIN evidencias ON compra.numeroOrden = evidencias.noOrden
             WHERE id_user = ?
             GROUP BY numeroOrden
             ORDER BY STR_TO_DATE(compra.diaEntrega, '%Y-%m-%d') ASC,
                      CAST(compra.horaEntrega AS TIME) ASC",
            [$id]
        )->getResultArray();
    }

    /** Datos del cliente para una entrega específica */
    public function dataCustomer(string $dni): array
    {
        return $this->db->query(
            "SELECT numeroOrden, cantidad, diaEntrega, horaEntrega, nombreCliente,
             telefonoCliente, telefonoEntrega, personaEntrega, nota, direccion,
             geolocalizacion, caracteristicasDomicilio, confirmarDomicilio,
             detallesExteriorDomicilio, statusEnvio, baucher,
             GROUP_CONCAT(DISTINCT productos.modelo SEPARATOR ',') AS modelos,
             GROUP_CONCAT(compra.cantidad SEPARATOR ',') AS cantidad,
             GROUP_CONCAT(DISTINCT evidencias.fotografia SEPARATOR ',') AS evidencia
             FROM compra
             INNER JOIN productos ON compra.producto = productos.id_producto
             LEFT  JOIN evidencias ON compra.numeroOrden = evidencias.noOrden
             WHERE numeroOrden = ?
             GROUP BY numeroOrden",
            [$dni]
        )->getResultArray();
    }

    /** Modelos y cantidades de una orden específica */
    public function mQuantityModels(string $orden): array
    {
        return $this->db->query(
            "SELECT productos.modelo, compra.cantidad, prod_img.imagen
             FROM compra
             INNER JOIN productos ON compra.producto = productos.id_producto
             INNER JOIN (
                 SELECT img.producto AS id_producto, img.imagen
                 FROM imagenes img
                 GROUP BY img.producto
             ) prod_img ON productos.id_producto = prod_img.id_producto
             WHERE numeroOrden = ?",
            [$orden]
        )->getResultArray();
    }

    /** Modelos asignados a la ruta del repartidor */
    public function mModels(int $id): array
    {
        return $this->db->query(
            "SELECT DISTINCT compra.numeroOrden, productos.modelo, compra.cantidad, prod_img.imagen
             FROM compra
             INNER JOIN entrega  ON entrega.orden    = compra.numeroOrden
             INNER JOIN rutas    ON entrega.ruta     = rutas.id_rutas
             INNER JOIN usuarios ON rutas.chofer     = usuarios.id_user
             INNER JOIN productos ON compra.producto = productos.id_producto
             INNER JOIN (
                 SELECT img.producto AS id_producto, img.imagen
                 FROM imagenes img
                 GROUP BY img.producto
             ) prod_img ON productos.id_producto = prod_img.id_producto
             WHERE id_user = ?",
            [$id]
        )->getResultArray();
    }

    /**
     * Subir foto de evidencia de entrega y actualizar inventario.
     * StatusEnvio = 3 → entregado.
     */
    public function uploadEvidencia(array $data): bool
    {
        $this->db->transBegin();

        $this->db->query(
            "INSERT INTO evidencias(id_evid, noOrden, chofer, fotografia, fecha)
             VALUES(NULL, ?, ?, ?, ?)",
            [$data['noOrder'], $data['idChofer'], $data['picture'], $data['dateUpload']]
        );

        $this->db->query(
            "UPDATE compra SET statusEnvio = '3' WHERE numeroOrden = ?",
            [$data['noOrder']]
        );

        // Calcular y descontar materiales del inventario
        $items = $this->db->query(
            "SELECT inprod.id_item,
             SUM(inicio.cantidad * inprod.cantidad) AS sumacantidad,
             inicio.diaEntrega, inicio.horaEntrega
             FROM (
                 SELECT com.diaEntrega, com.numeroOrden, com.producto,
                        SUM(com.cantidad) AS cantidad, com.horaEntrega
                 FROM compra com, productos prod
                 WHERE com.producto = prod.id_producto AND com.numeroOrden = ?
                 GROUP BY com.producto
             ) inicio
             INNER JOIN ingrediente_producto inprod ON inicio.producto = inprod.id_producto
             LEFT  JOIN inventario inv ON inprod.id_item = inv.id_item AND inv.ingrediente = 0
             GROUP BY inprod.id_item",
            [$data['noOrder']]
        )->getResultArray();

        foreach ($items as $item) {
            $this->db->query(
                "UPDATE inventario
                 SET cantidad_logica = cantidad_fisica - ?,
                     cantidad_fisica = cantidad_fisica - ?
                 WHERE id_item = ?",
                [$item['sumacantidad'], $item['sumacantidad'], $item['id_item']]
            );
        }

        if ($this->db->transStatus() === false) {
            $this->db->transRollback();
            return false;
        }
        $this->db->transCommit();
        return true;
    }

    /** Marcar pedido como en camino (statusEnvio = 2) */
    public function mValidateProductGive(string $orden): bool
    {
        return (bool) $this->db->query(
            "UPDATE compra SET statusEnvio = '2' WHERE numeroOrden = ?",
            [$orden]
        );
    }
}
