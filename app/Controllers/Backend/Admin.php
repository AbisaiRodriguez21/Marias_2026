<?php
namespace App\Controllers\Backend;

use App\Controllers\BaseController;
use App\Models\Backend\AdminModel;
use App\Models\Backend\ProductionHelperModel;
use App\Models\Backend\CommonModel;

/**
 * Admin — Panel de administración (CI4)
 */
class Admin extends BaseController
{
    protected AdminModel            $adminModel;
    protected ProductionHelperModel $productionModel;
    protected CommonModel           $commonModel;

    public function __construct()
    {
        $this->adminModel      = new AdminModel();
        $this->productionModel = new ProductionHelperModel();
        $this->commonModel     = new CommonModel();
    }

    private function render(string $module, string $title, array $data = [], array $extraJS = [], array $extraExternalJS = []): string
    {
        $data['page']    = view('backend/modules/' . $module, $data);
        
        $data['title']   = $title;
        $data['extraJS'] = $extraJS;
        
        if (!empty($extraExternalJS)) {
            $data['extraExternalJS'] = $extraExternalJS;
        }
        
        // Capturamos cada pieza y las concatenamos en un solo string HTML
        $html = '';
        
        // A) Arriba: Los estilos y barra de navegación
        $html .= view('backend/layout_dore/header', $data);
        
        // B) Lado: El menú lateral (con el diseño compacto que armamos)
        $html .= view('backend/layout_dore/sidebar', $data);
        
       
        $html .= '<main>';
        // Inputs ocultos que admin.js y módulos JS leen via $("#route").val()
        $html .= '<input type="hidden" name="route"          id="route"          value="' . base_url() . '">';
        $html .= '<input type="hidden" name="route_prod_img" id="route_prod_img" value="' . base_url('assets/img/modelos/') . '">';
        $html .= '<div class="container-fluid">';
        $html .= $data['page'];
        $html .= '</div>';
        $html .= '</main>';
        
        // D) Abajo: El pie de página y los scripts de Dore + tus scripts personalizados ($extraJS)
        $html .= view('backend/layout_dore/footer', $data);
        
        return $html;
    }

    public function index(): string
    {
        $data['statistic'] = $this->adminModel->statistic();
        return $this->render('main', 'Dashboard', $data);
    }

    public function compras(): string
    {
        return $this->render('compras', 'Compras', [], ['assets/js/main/admin_purchase.js']);
    }

    public function compras_sinentregar(): string
    {
        $data['hoy'] = date('Y-m-d');
        return $this->render('compras_sinentregar', 'Sin Entregar', $data, ['assets/js/main/admin_purchase_sinentrega.js']);
    }

    public function compras_sinpagar(): string
    {
        return $this->render('compras_sinpagar', 'Sin Pagar', [], ['assets/js/main/admin_purchase_sinpago.js']);
    }

    public function compras_ruta(): string
    {
        return $this->render('compras_ruta', 'Compras Ruta', [], ['assets/js/main/admin_purchase_ruta.js']);
    }

    public function pedidos_sinentregar(): string
    {
        return $this->render('pedidos_sinentregar', 'Pedidos Sin Entregar', [], ['assets/js/main/admin_purchase.js']);
    }

    public function compras_qr(): string
    {
        return $this->render('compras_qr', 'Compras QR', [], ['assets/js/main/admin_purchase_qr.js']);
    }

    public function crear_qr(): string
    {
        return $this->render('compras_qr_crear', 'Crear QR', [], ['assets/js/main/admin_purchase_qr.js']);
    }

    public function productos(): string
    {
        $data['products'] = $this->adminModel->getProducts();
        $data['unidadMedida'] = $this->adminModel->getUnidadMedida(); 
        
        return $this->render('productos', 'Lista de Productos', $data, [
            'assets/js/main/admin_product_materials.js',
        ]);
    }

    public function productos_detalle(): string
    {
        $id_producto = $this->request->getGet("id_producto");
        $data['pdetalle'] = $this->adminModel->getProductsId($id_producto);
        $data['material'] = $this->adminModel->getInventario();
        return $this->render('productos_detalle', 'Detalle Producto', $data, ['assets/js/main/admin_product_materials.js']);
    }

    public function inventario_detalle(): string
    {
        $idItem = $this->request->getGet("idItem");
        $data['idItem']   = $idItem;

        $data['pdetalle'] = $this->adminModel->getIngInv($idItem); 

        $data['material'] = $this->adminModel->getInventario();
        return $this->render('inventario_detalle', 'Subinventario', $data, ['assets/js/main/admin_material_inv.js']);
    }

    public function pagos(): string
    {
        return $this->render('pagos', 'Pagos', [], ['assets/js/main/admin_payments.js']);
    }

    public function slopes(): string
    {
        return $this->render('pending', 'Ventas', []);
    }

    public function incompleto(): string
    {
        return $this->render('incompleted', 'Pedidos Incompletos', []);
    }

    public function users(): string
    {
        return $this->render('users', 'Usuarios', []);
    }

    public function deliver(): string
    {
        $data['driver'] = $this->adminModel->getUserDriver();
        
        $data['route'] = $this->adminModel->getRoute(); 
        
        return $this->render('deliver', 'Asignar Rutas', $data, ['assets/js/main/admin_delivery_assignment.js']);
    }

    public function deliveryfullmap(): string
    {
        $googleMapApiKey = $this->commonModel->getMapsApiKey();
        $extraExternalJS = ["https://maps.googleapis.com/maps/api/js?key=" . $googleMapApiKey . "&libraries=places"];
        return $this->render('delivery_full_map', 'Mapa de entregas', [], ['assets/js/main/admin_delivery_full_map.js'], $extraExternalJS);
    }

    public function addRoute(): string
    {
        $data['drivers'] = $this->adminModel->getUserDriver();
        $data['route']   = $this->adminModel->getRoute();
        return $this->render('route', 'Asignar Rutas', $data);
    }

    public function deliverytimes(): string
    {
        $googleMapApiKey = $this->commonModel->getMapsApiKey();
        $extraExternalJS = ["https://maps.googleapis.com/maps/api/js?key=" . $googleMapApiKey . "&libraries=places"];
        return $this->render('delivery_times', 'Horarios de entrega', [], [
            'assets/js/jquery.common.g-map-init.js',
            'assets/js/main/admin_delivery_times.js'
        ], $extraExternalJS);
    }

    public function shipmentcosts(): string
    {
        $googleMapApiKey = $this->commonModel->getMapsApiKey();
        $extraExternalJS = ["https://maps.googleapis.com/maps/api/js?key=" . $googleMapApiKey . "&libraries=places"];
        return $this->render('shipment-cost-calc', 'Costos de envío', [], [
            'assets/js/jquery.common.g-map-init.js',
            'assets/js/main/admin_shipment_costs.js'
        ], $extraExternalJS);
    }

    public function productionhelper(): string
    {
        return $this->render('production-helper', 'Auxiliar de producción', [], ['assets/js/main/admin_production_helper.js']);
    }

    public function productdescriptions(): string
    {
        return $this->render('product_descriptions', 'Descripciones de productos', [], [
            'assets/js/main/admin_product_descriptions.js',
            'assets/js/plugins/jquery-ui/jquery-ui.min.js'
        ]);
    }

    public function productssorting(): string
    {
        $data['products'] = $this->adminModel->getProductsSorted();
        return $this->render('products_sorting', 'Ordenamiento de productos', $data, [
            'assets/js/plugins/jquery-ui/jquery-ui.min.js',
            'assets/js/main/admin_product_sorting.js'
        ]);
    }

    public function unidad_medida(): string
    {
        return $this->render('unidad_medida', 'Unidades de Medida', []);
    }

    public function inventario(): string
    {
        $data['unidadMedida'] = $this->adminModel->mGetUnidadMedida(); 
        $data['inventario']   = $this->adminModel->mGetInventario(); // Se inyecta la variable pre-cargada
        return $this->render('inventario', 'Inventario', $data);
    }

    public function incidencia(): string
    {
        $data['material'] = $this->adminModel->getInventario(); // Corregido: igualado a CI3
        return $this->render('incidencia', 'Incidencias', $data);
    }

    public function expirar(): string
    {
        return $this->render('expirar', 'Por Expirar', [], ['assets/js/main/admin_expirar.js']);
    }

    public function materialfull(): string
    {
        $data['material'] = $this->adminModel->mGetmaterualfull(); 
        $data['producto'] = $this->adminModel->getProducts(); 
        return $this->render('materialfull', 'Material para pedidos', $data, ['assets/js/main/admin_material_pedido.js']);
    }

    public function materialpagado(): string
    {
        return $this->render('materialpagado', 'Material Pedidos Pagados', [], ['assets/js/main/admin_material_pagado.js']);
    }

    public function materialpagado_h1(): string
    {
        $data['material'] = $this->adminModel->getMaterialPagadoByHour('08:00', '12:00', 'domicilio');
        return $this->render('materialpagado_h1', 'Material Pedidos Pagados', $data, ['assets/js/main/admin_materialpagado_h1.js']);
    }

    public function materialpagado_h1marias(): string
    {
        $data['material'] = $this->adminModel->getMaterialPagadoByHour('08:00', '12:00', 'marias');
        return $this->render('materialpagado_h1marias', 'Material Pedidos Pagados', $data, ['assets/js/main/admin_materialpagado_h1.js']);
    }

    public function materialpagado_h2(): string
    {
        $data['material'] = $this->adminModel->getMaterialPagadoByHour('12:01', '16:00', 'domicilio');
        return $this->render('materialpagado_h2', 'Material Pedidos Pagados', $data, ['assets/js/main/admin_materialpagado_h1.js']);
    }

    public function materialpagado_h2marias(): string
    {
        $data['material'] = $this->adminModel->getMaterialPagadoByHour('12:01', '16:00', 'marias');
        return $this->render('materialpagado_h2marias', 'Material Pedidos Pagados', $data, ['assets/js/main/admin_materialpagado_h1.js']);
    }

    public function materialpagado_h3(): string
    {
        $data['material'] = $this->adminModel->getMaterialPagadoByHour('16:01', '20:00', 'domicilio');
        return $this->render('materialpagado_h3', 'Material Pedidos Pagados', $data, ['assets/js/main/admin_materialpagado_h1.js']);
    }

    public function materialpagado_h3marias(): string
    {
        $data['material'] = $this->adminModel->getMaterialPagadoByHour('16:01', '20:00', 'marias');
        return $this->render('materialpagado_h3marias', 'Material Pedidos Pagados', $data, ['assets/js/main/admin_materialpagado_h1.js']);
    }

    public function materialpagado_h4(): string
    {
        $data['material'] = $this->adminModel->getMaterialPagadoByHour('20:01', '23:59', 'domicilio');
        return $this->render('materialpagado_h4', 'Material Pedidos Pagados', $data, ['assets/js/main/admin_materialpagado_h1.js']);
    }

    public function materialpagado_h4marias(): string
    {
        $data['material'] = $this->adminModel->getMaterialPagadoByHour('20:01', '23:59', 'marias');
        return $this->render('materialpagado_h4marias', 'Material Pedidos Pagados', $data, ['assets/js/main/admin_materialpagado_h1.js']);
    }

    public function ingredientes(): string
    {
        $data['material'] = $this->adminModel->getInventario();
        $data['producto'] = $this->adminModel->getProducts();
        return $this->render('ingredientes', 'Ingredientes', $data);
    }

    public function top(): string
    {
        $data['material'] = $this->adminModel->getInventario();
        $data['producto'] = $this->adminModel->getProducts();
        return $this->render('top', 'Cocina', $data);
    }
    public function prueba_dore()
    {
        // 1. Cargamos la cabecera (CSS y Menú superior)
        echo view('backend/layout_dore/header');
        
        // 2. Cargamos el menú lateral que armamos
        echo view('backend/layout_dore/sidebar');
        
        // 3. Cargamos el contenido central de prueba
        echo view('backend/dore_test');
        
        // 4. Cargamos el pie de página (JS de animaciones)
        echo view('backend/layout_dore/footer');
    }
}