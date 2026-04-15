<?php

namespace App\Models\Backend;

use CodeIgniter\Model;

/**
 * ProductionHelperModel — Gestión del helper de producción.
 * Calcula unidades a producir por tipo de entrega, fecha y horario.
 *
 * SEGURIDAD: Todos los queries usan bindings (?) — sin concatenación directa.
 * NOTA: Los queries complejos de esta clase usaban interpolación directa en CI3.
 *       Se migró completamente a prepared statements.
 */
class ProductionHelperModel extends Model
{
    protected $db;

    public function __construct()
    {
        parent::__construct();
        $this->db = \Config\Database::connect();
    }

    // ─── Helpers privados ─────────────────────────────────────────────────────

    private function existsProductsByFilters(string $dType, string $dDate, string $dStartHour, string $dFinishHour): bool
    {
        $row = $this->db->query(
            "SELECT COUNT(c.producto) AS total
             FROM compra c
             INNER JOIN pagos p ON c.numeroOrden = p.numeroOrden
             WHERE p.statusPago = 1
               AND c.tipoEntrega = ?
               AND c.diaEntrega  = DATE_FORMAT(STR_TO_DATE(?, '%d-%m-%Y'), '%Y-%m-%d')
               AND CAST(c.horaEntrega AS TIME) BETWEEN CAST(? AS TIME) AND CAST(? AS TIME)",
            [$dType, $dDate, $dStartHour, $dFinishHour]
        )->getRowArray();

        return intval($row['total']) > 0;
    }

    private function getProductionHelperId(string $dType, string $dDate, string $dStartHour, string $dFinishHour): int
    {
        $resultset = $this->db->query(
            "SELECT id_produccion FROM produccion_auxiliar
             WHERE tipoEntrega = ? AND fechaEntrega = ? AND horaInicioEntrega = ? AND horaFinEntrega = ?",
            [$dType, $dDate, $dStartHour, $dFinishHour]
        );

        if ($resultset->getNumRows() > 0) {
            return intval($resultset->getRowArray()['id_produccion']);
        }

        $this->db->query(
            "INSERT INTO produccion_auxiliar(tipoEntrega, fechaEntrega, horaInicioEntrega, horaFinEntrega)
             VALUES(?, ?, ?, ?)",
            [$dType, $dDate, $dStartHour, $dFinishHour]
        );

        return $this->db->insertID();
    }

    // ─── Público ──────────────────────────────────────────────────────────────

    /**
     * Obtiene los productos a producir según tipo de entrega, fecha y horario.
     * Mantiene historial de unidades realizadas en tabla espejo.
     */
    public function getProductsByDeliveryTypeDateAndHour(
        string $dType,
        string $dDate,
        string $dStartHour,
        string $dFinishHour
    ): array {
        if (! $this->existsProductsByFilters($dType, $dDate, $dStartHour, $dFinishHour)) {
            return [];
        }

        $this->db->transBegin();

        try {
            $id = $this->getProductionHelperId($dType, $dDate, $dStartHour, $dFinishHour);

            // Copiar al espejo
            $this->db->query(
                "INSERT INTO produccion_auxiliar_productos_espejo(id_produccion, id_producto, unidades, unidades_realizadas)
                 SELECT id_produccion, id_producto, unidades, unidades_realizadas
                 FROM produccion_auxiliar_productos WHERE id_produccion = ?",
                [$id]
            );

            // Limpiar tabla principal de este id
            $this->db->query(
                "DELETE FROM produccion_auxiliar_productos WHERE id_produccion = ?",
                [$id]
            );

            // Reinsertar con datos actualizados del espejo
            $this->db->query(
                "INSERT INTO produccion_auxiliar_productos(id_produccion, id_producto, unidades, unidades_realizadas)
                 SELECT ?, p.id_producto, p.unidades, IFNULL(pape.unidades_realizadas, 0)
                 FROM (
                     SELECT c.producto AS id_producto, SUM(cantidad) AS unidades
                     FROM compra c INNER JOIN pagos p ON c.numeroOrden = p.numeroOrden
                     WHERE p.statusPago = 1
                       AND c.tipoEntrega = ?
                       AND c.diaEntrega  = DATE_FORMAT(STR_TO_DATE(?, '%d-%m-%Y'), '%Y-%m-%d')
                       AND CAST(c.horaEntrega AS TIME) BETWEEN CAST(? AS TIME) AND CAST(? AS TIME)
                     GROUP BY c.producto
                 ) p
                 LEFT JOIN (
                     SELECT id_produccion, id_producto, unidades, unidades_realizadas
                     FROM produccion_auxiliar_productos_espejo WHERE id_produccion = ?
                 ) pape ON p.id_producto = pape.id_producto",
                [$id, $dType, $dDate, $dStartHour, $dFinishHour, $id]
            );

            // Limpiar espejo
            $this->db->query("TRUNCATE TABLE produccion_auxiliar_productos_espejo");

            $this->db->transCommit();

        } catch (\Exception $e) {
            $this->db->transRollback();
            return [];
        }

        // Consulta final con info completa de los productos
        return $this->db->query(
            "SELECT prod.id_producto,
             prod.descripcion AS id_descripcion,
             prod.nombre AS nombre_producto,
             prod.modelo AS modelo_producto,
             prod_cant.unidades,
             prod_img.imagen,
             IFNULL(pape.id_produccion, -1) AS id_produccion,
             IFNULL(pape.unidades_realizadas, 0) AS unidades_realizadas
             FROM productos prod
             INNER JOIN (
                 SELECT c.producto AS id_producto, SUM(cantidad) AS unidades
                 FROM compra c INNER JOIN pagos p ON c.numeroOrden = p.numeroOrden
                 WHERE p.statusPago = 1
                   AND c.tipoEntrega = ?
                   AND c.diaEntrega  = DATE_FORMAT(STR_TO_DATE(?, '%d-%m-%Y'), '%Y-%m-%d')
                   AND CAST(c.horaEntrega AS TIME) BETWEEN CAST(? AS TIME) AND CAST(? AS TIME)
                 GROUP BY c.producto
             ) prod_cant ON prod.id_producto = prod_cant.id_producto
             INNER JOIN (
                 SELECT img.producto AS id_producto, img.imagen
                 FROM imagenes img GROUP BY img.producto
             ) prod_img ON prod.id_producto = prod_img.id_producto
             LEFT JOIN (
                 SELECT id_produccion, id_producto, unidades, unidades_realizadas
                 FROM produccion_auxiliar_productos WHERE id_produccion = ?
             ) pape ON prod.id_producto = pape.id_producto
             ORDER BY prod.modelo",
            [$dType, $dDate, $dStartHour, $dFinishHour, $id]
        )->getResultArray();
    }

    /** Actualizar unidades realizadas para un producto en el helper */
    public function updateProductionUnits(int $productionHelperId, int $productId, int $units): bool
    {
        return (bool) $this->db->query(
            "UPDATE produccion_auxiliar_productos
             SET unidades_realizadas = ?
             WHERE id_produccion = ? AND id_producto = ?",
            [$units, $productionHelperId, $productId]
        );
    }

    // ─── Descripción de productos ─────────────────────────────────────────────

    public function getProductsDescriptions(): array
    {
        return $this->db->query(
            "SELECT des.id_descripcion, des.t_fresa, des.no_fresas, des.no_fresas_cafe,
             des.no_fresas_blanca, des.no_rosas, des.espirales, des.puntos, des.rayas,
             des.figuras, des.lisa, des.s_chocolate, des.desnuda_rayada,
             des.rosa_de_chocolate, des.palo_chico, des.palo_grande,
             (SELECT psi.imagen FROM productos prod
              INNER JOIN products_single_image psi ON prod.id_producto = psi.id_producto
              WHERE prod.descripcion = des.id_descripcion
              ORDER BY prod.id_producto LIMIT 1) AS imagen
             FROM descripcion des ORDER BY des.id_descripcion"
        )->getResultArray();
    }

    public function insertProductDescription(array $data): bool
    {
        return (bool) $this->db->query(
            "INSERT INTO descripcion(t_fresa, no_fresas, no_fresas_cafe, no_fresas_blanca,
             no_rosas, espirales, puntos, rayas, figuras, lisa,
             s_chocolate, desnuda_rayada, rosa_de_chocolate, palo_chico, palo_grande)
             VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            [$data['tStrawberry'], $data['nStrawberry'], $data['nStrawberryBrown'],
             $data['nStrawberryWhite'], $data['nRoses'], $data['nSpirals'],
             $data['nDots'], $data['nStripes'], $data['nFigures'], $data['nFlats'],
             $data['nChocolate'], $data['nNakedStripes'], $data['nChocolateRose'],
             $data['nSmallStick'], $data['nBigStick']]
        );
    }

    public function updateProductDescription(array $data): bool
    {
        return (bool) $this->db->query(
            "UPDATE descripcion SET
             t_fresa=?, no_fresas=?, no_fresas_cafe=?, no_fresas_blanca=?,
             no_rosas=?, espirales=?, puntos=?, rayas=?, figuras=?, lisa=?,
             s_chocolate=?, desnuda_rayada=?, rosa_de_chocolate=?, palo_chico=?, palo_grande=?
             WHERE id_descripcion=?",
            [$data['tStrawberry'], $data['nStrawberry'], $data['nStrawberryBrown'],
             $data['nStrawberryWhite'], $data['nRoses'], $data['nSpirals'],
             $data['nDots'], $data['nStripes'], $data['nFigures'], $data['nFlats'],
             $data['nChocolate'], $data['nNakedStripes'], $data['nChocolateRose'],
             $data['nSmallStick'], $data['nBigStick'], $data['descriptionId']]
        );
    }

    // ─── Materiales de productos ──────────────────────────────────────────────

    public function getProductMaterials(int $productId): array
    {
        $result = $this->db->query(
            "SELECT prod.id_producto, psi.imagen, des.t_fresa, des.no_fresas,
             des.no_fresas_cafe, des.no_fresas_blanca, des.no_rosas, des.espirales,
             des.puntos, des.rayas, des.figuras, des.lisa, des.s_chocolate,
             des.desnuda_rayada, des.rosa_de_chocolate, des.palo_chico, des.palo_grande
             FROM productos prod
             LEFT JOIN products_single_image psi ON prod.id_producto = psi.id_producto
             LEFT JOIN productos_materiales des   ON prod.id_producto = des.id_producto
             WHERE prod.id_producto = ?",
            [$productId]
        );

        return $result->getNumRows() > 0 ? $result->getRowArray() : [];
    }

    public function saveProductMaterials(array $data): bool
    {
        $productId = (int) $data['productId'];

        $this->db->transBegin();
        try {
            $this->db->query("DELETE FROM productos_materiales WHERE id_producto = ?", [$productId]);

            $this->db->query(
                "INSERT INTO productos_materiales(
                 id_producto, t_fresa, no_fresas, no_fresas_cafe, no_fresas_blanca,
                 no_rosas, espirales, puntos, rayas, figuras, lisa,
                 s_chocolate, desnuda_rayada, rosa_de_chocolate, palo_chico, palo_grande)
                 VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                [$productId, $data['tStrawberry'], $data['nStrawberry'], $data['nStrawberryBrown'],
                 $data['nStrawberryWhite'], $data['nRoses'], $data['nSpirals'],
                 $data['nDots'], $data['nStripes'], $data['nFigures'], $data['nFlats'],
                 $data['nChocolate'], $data['nNakedStripes'], $data['nChocolateRose'],
                 $data['nSmallStick'], $data['nBigStick']]
            );

            $this->db->transCommit();
            return true;
        } catch (\Exception $e) {
            $this->db->transRollback();
            return false;
        }
    }
}
