<?php

use CodeIgniter\Router\RouteCollection;

/**
 * Routes.php - Marías de Chocolate CI4
 * Migrado desde CI3. Rutas explícitas para mayor control y seguridad.
 */

/** @var RouteCollection $routes */

// ─── Página raíz ────────────────────────────────────────────────────────────
$routes->get('/', 'Home::index');
$routes->get('home', 'Home::index');

// ─── Autenticación (admin + repartidor) ─────────────────────────────────────
$routes->get('login',           'Home::login');
$routes->get('ruta',            'Home::ruta');
$routes->post('home/access',    'Home::access');
$routes->post('home/logoutAdmin',   'Home::logoutAdmin');
$routes->post('home/logoutReparto', 'Home::logoutReparto');
// Ruta para probar el nuevo diseño de Dore
$routes->get('admin/prueba_dore', 'Backend\Admin::prueba_dore');
// ─── Webhook Conekta (sin auth, Conekta llama aquí) ─────────────────────────
$routes->post('orden/webhook',  'Orden::webhook');

// ─── Frontend Cliente ────────────────────────────────────────────────────────
$routes->group('customer', function ($routes) {
    $routes->get('/',                       'Frontend\Customer\Home::index');
    $routes->get('home',                    'Frontend\Customer\Home::index');
    $routes->get('productos',               'Frontend\Customer\Home::P1');
    $routes->get('detalle/(:num)',          'Frontend\Customer\Home::description/$1');
    $routes->get('entrega',                 'Frontend\Customer\Home::P2');
    $routes->get('resumen/(:segment)',      'Frontend\Customer\Home::P3/$1');
    $routes->get('pago/(:segment)',         'Frontend\Customer\Home::pago/$1');
    $routes->get('login',                   'Frontend\Customer\Home::login');
    $routes->get('bancomer/(:segment)',     'Frontend\Customer\Home::bancomer/$1');
    $routes->get('oxxo/(:segment)',         'Frontend\Customer\Home::oxxo/$1');
    $routes->get('seguimiento',             'Frontend\Customer\Home::seguimientoEnvio');
    $routes->get('estado-envio',            'Frontend\Customer\Home::statusEnvio');
    $routes->get('detalle-orden/(:segment)/(:segment)', 'Frontend\Customer\Home::detail/$1/$2');
    $routes->get('error-pago',              'Frontend\Customer\Home::errorPay');
    $routes->get('mapa',                    'Frontend\Customer\Home::mapa');

    // API AJAX del carrito
    $routes->get('api/productos',           'Frontend\Customer\Products::getProducts');
    $routes->post('api/agregar',            'Frontend\Customer\Products::addCart');
    $routes->get('api/carrito',             'Frontend\Customer\Products::dataCart');
    $routes->post('api/carrito/contenido',  'Frontend\Customer\Products::contentCart');
    $routes->post('api/carrito/eliminar',   'Frontend\Customer\Products::deleteItemCart');
    $routes->post('api/guardar-orden',      'Frontend\Customer\Products::entregaProductos');
    $routes->post('api/datos-pago',         'Frontend\Customer\Products::getDataPayment');
    $routes->post('api/verificar',          'Frontend\Customer\Products::verificarSeguimiento');
    $routes->post('api/logout',             'Frontend\Customer\Products::signOff');
    $routes->get('pago/status/(:segment)',  'Frontend\Customer\Products::payStatus/$1');
    $routes->post('api/subir-baucher',      'Frontend\Customer\Products::uploadBaucher');
});

// ─── Frontend Repartidor ─────────────────────────────────────────────────────
$routes->group('reparto', function ($routes) {
    $routes->get('/',                       'Frontend\Ruta\Home::index');
    $routes->get('home',                    'Frontend\Ruta\Home::index');
    $routes->get('mapa',                    'Frontend\Ruta\Home::showMap');
    $routes->get('descripcion/(:segment)',  'Frontend\Ruta\Home::description/$1');
    $routes->get('ubicacion-cliente',       'Frontend\Ruta\Home::showMapClient');

    // API AJAX del repartidor
    $routes->get('api/ruta',                'Frontend\Ruta\Action::getRoad');
    $routes->get('api/ruta/mapa',           'Frontend\Ruta\Action::getRoad2');
    $routes->post('api/subir-evidencia',    'Frontend\Ruta\Action::loadPicture');
    $routes->post('api/validar-entrega',    'Frontend\Ruta\Action::validateProductGive');
});

// ─── Backend Admin ───────────────────────────────────────────────────────────
$routes->group('admin', ['filter' => 'authAdmin'], function ($routes) {
    $routes->get('/',                       'Backend\Admin::index');
    
    // COMPRAS Y PAGOS
    $routes->get('compras',                 'Backend\Admin::compras');
    $routes->get('compras_sinentregar',     'Backend\Admin::compras_sinentregar'); // 
    $routes->get('compras/sin-pagar',       'Backend\Admin::compras_sinpagar');
    $routes->get('compras/ruta',            'Backend\Admin::compras_ruta');
    $routes->get('pagos',                   'Backend\Admin::pagos');
    $routes->get('incompleto',              'Backend\Admin::incompleto'); // 
    $routes->get('expirar',                 'Backend\Admin::expirar'); // 

    // Rutas AJAX para Inventario
    $routes->post('admin/api/inventario/add', 'Backend\Procedure::addInventario');
    $routes->post('admin/api/inventario/update', 'Backend\Procedure::updateInventario');
    // PRODUCTOS, INVENTARIO E INCIDENCIAS
    $routes->get('productos',               'Backend\Admin::productos');
    $routes->get('productssorting',         'Backend\Admin::productssorting'); // 
    $routes->get('unidad_medida',           'Backend\Admin::unidad_medida'); // 
    $routes->get('inventario',              'Backend\Admin::inventario'); // 
    $routes->get('incidencia',              'Backend\Admin::incidencia'); // 
    $routes->get('ingredientes',            'Backend\Admin::ingredientes');
    $routes->get('productdescriptions',     'Backend\Admin::productdescriptions'); // 
    
    $routes->get('productos/detalle',       'Backend\Admin::productos_detalle');
    $routes->get('inventario/detalle',      'Backend\Admin::inventario_detalle');

    // USUARIOS
    $routes->get('users',                   'Backend\Admin::users'); // 

    // ENTREGAS Y RUTAS
    $routes->get('addRoute',                'Backend\Admin::addRoute'); // 
    $routes->get('deliver',                 'Backend\Admin::deliver'); // 
    $routes->get('deliverytimes',           'Backend\Admin::deliverytimes'); // 
    $routes->get('deliveryfullmap',         'Backend\Admin::deliveryfullmap'); // 
    $routes->get('shipmentcosts',           'Backend\Admin::shipmentcosts'); // 

    // COCINA Y MATERIALES
    $routes->get('top',                     'Backend\Admin::top'); //  (Top ventas)
    $routes->get('productionhelper',        'Backend\Admin::productionhelper'); // 
    $routes->get('materialfull',            'Backend\Admin::materialfull'); // 
    $routes->get('materialpagado',          'Backend\Admin::materialpagado'); // 
    $routes->get('materialpagado_h1',       'Backend\Admin::materialpagado_h1'); // 
    $routes->get('materialpagado_h2',       'Backend\Admin::materialpagado_h2'); // 
    $routes->get('materialpagado_h3',       'Backend\Admin::materialpagado_h3'); // 
    $routes->get('materialpagado_h4',       'Backend\Admin::materialpagado_h4'); // 
    
    // Extras de materiales
    $routes->get('materialpagado_h1marias', 'Backend\Admin::materialpagado_h1marias');
    $routes->get('materialpagado_h2marias', 'Backend\Admin::materialpagado_h2marias');
    $routes->get('materialpagado_h3marias', 'Backend\Admin::materialpagado_h3marias');
    $routes->get('materialpagado_h4marias', 'Backend\Admin::materialpagado_h4marias');
    
    $routes->get('ventas',                  'Backend\Admin::slopes');
});

// ─── Backend Procedimientos (API AJAX del admin) ─────────────────────────────
$routes->group('admin/api', ['filter' => 'authAdmin'], function ($routes) {
    $routes->post('compras',                'Backend\Procedure::listaCompras');
    $routes->post('compras/sin-entregar',   'Backend\Procedure::listaComprasSinEntregar');
    $routes->post('compras/ruta',           'Backend\Procedure::listaComprasRuta');
    $routes->post('compras/sin-pagar',      'Backend\Procedure::listaComprasSinPagar');
    $routes->post('cliente/actualizar',     'Backend\Procedure::updateDataClient');
    $routes->post('orden/duplicar',         'Backend\Procedure::duplicaNoOrden');
    $routes->post('orden/duplicar-sin-entregar', 'Backend\Procedure::duplicaNoOrdenSinEntregar');
    $routes->post('orden/duplicar-sin-pagar',    'Backend\Procedure::duplicaNoOrdenSinPagar');
    $routes->post('compra/detalle',         'Backend\Procedure::getBuySpecific');
    $routes->post('compra/eliminar',        'Backend\Procedure::deleteItemBuy');
    
    $routes->post('producto/crear',         'Backend\Procedure::insertProduct');
    $routes->post('producto/actualizar',    'Backend\Procedure::updateItemProduct');
    $routes->post('producto/imagen/agregar','Backend\Procedure::addNewPicture');
    $routes->post('producto/imagen/eliminar','Backend\Procedure::dropPictureProduct');
    $routes->post('producto/eliminar',      'Backend\Procedure::dropItemProduct');
    
    $routes->post('pagos/lista',            'Backend\Procedure::listaPagos');
    $routes->post('pagos/actualizar',       'Backend\Procedure::updatePayClient');
    $routes->post('incompletos',            'Backend\Procedure::buyIncompleted');
    $routes->post('pago-libre',             'Backend\Procedure::freePayment');
    $routes->post('incompleto/eliminar',    'Backend\Procedure::dropBuyIncompleted');
    
    $routes->post('usuarios',               'Backend\Procedure::getUsers');
    $routes->post('usuario/agregar',        'Backend\Procedure::addUser');
    $routes->post('usuario/actualizar',     'Backend\Procedure::updateUser');
    
    $routes->post('ruta/agregar',           'Backend\Procedure::addRoute');
    $routes->post('entregas/lista',         'Backend\Procedure::listDeliver');
    $routes->post('entrega/asignar',        'Backend\Procedure::addDeliver');
    $routes->post('entrega/remover',        'Backend\Procedure::removeDeliveryAssignment');
    $routes->post('entrega/activar',        'Backend\Procedure::activeEntrega');
    $routes->post('horarios',               'Backend\Procedure::deliveryTimesList');
    $routes->post('horario/guardar',        'Backend\Procedure::saveDeliveryTime');
    $routes->post('horario/eliminar',       'Backend\Procedure::deleteDeliveryTime');
    $routes->post('entregas/mapa-completo', 'Backend\Procedure::getAllDeliveriesToFullMap');
    
    $routes->post('produccion/productos',   'Backend\Procedure::getProductsByDeliveryTypeDateAndHour');
    $routes->post('produccion/actualizar',  'Backend\Procedure::updateProductionUnits');
    
    $routes->post('descripcion/lista',      'Backend\Procedure::getProductsDescription');
    $routes->post('descripcion/guardar',    'Backend\Procedure::saveProductsDescription');
    $routes->post('productos/ordenar',      'Backend\Procedure::saveSortedProducts');
    
    $routes->post('udm/lista',              'Backend\Procedure::getUnidadMedida');
    $routes->post('udm/agregar',            'Backend\Procedure::addUnidadMedida');
    $routes->post('udm/actualizar',         'Backend\Procedure::updateUnidadMedida');
    
    $routes->post('inventario/lista',       'Backend\Procedure::getInventario');
    $routes->post('inventario/agregar',     'Backend\Procedure::addInventario');
    $routes->post('inventario/actualizar',  'Backend\Procedure::updateInventario');
    
    $routes->post('incidencia/lista',       'Backend\Procedure::getIncidencia');
    $routes->post('incidencia/agregar',     'Backend\Procedure::addIncidencia');
    $routes->post('incidencia/actualizar',  'Backend\Procedure::updateIncidencia');
    
    $routes->post('expirar',                'Backend\Procedure::getExpira');
    $routes->post('pedido/cancelar',        'Backend\Procedure::updateCancelPed');
    
    $routes->post('ingrediente/detalle',    'Backend\Procedure::getDetalleIngProd');
    $routes->post('ingrediente/producto',   'Backend\Procedure::getIngProd');
    $routes->post('ingrediente/eliminar',   'Backend\Procedure::dropDetalleProd');
    $routes->post('ingredientes/lista',     'Backend\Procedure::getProductMaterials');
    $routes->post('ingredientes/guardar',   'Backend\Procedure::saveProductMaterials');
    $routes->post('ingrediente/lista',      'Backend\Procedure::getIngredienteProd'); 
    $routes->post('ingrediente/agregar',    'Backend\Procedure::addIngredientes');
    $routes->post('ingrediente/actualizar', 'Backend\Procedure::updateIngredientes');
    
    $routes->post('subinv/eliminar',        'Backend\Procedure::dropSubInv');
    $routes->post('subinv/agregar',         'Backend\Procedure::addSubInv');
    
    $routes->post('material/full',          'Backend\Procedure::getmaterualfull');
    $routes->post('material/full-detalle',  'Backend\Procedure::mGetmaterualfull');
    $routes->post('material/pagado',        'Backend\Procedure::mGetmaterualpagado');
    $routes->post('material/pagado/h1',     'Backend\Procedure::mGetmaterualpagadoH1');
    $routes->post('material/pagado/h2',     'Backend\Procedure::mGetmaterualpagadoH2');
    $routes->post('material/pagado/h3',     'Backend\Procedure::mGetmaterualpagadoH3');
    
    $routes->post('entregados',             'Backend\Procedure::mGetProdEntregados');
    $routes->post('entregados/h1',          'Backend\Procedure::mGetProdEntregadosh1');
    $routes->post('entregados/h2',          'Backend\Procedure::mGetProdEntregadosh2');
    $routes->post('entregados/h3',          'Backend\Procedure::mGetProdEntregadosh3');
    
    $routes->post('cocina/preparado',       'Backend\Procedure::activePrepado');
    $routes->post('cocina/material',        'Backend\Procedure::mGetMaterialCocina');
    $routes->post('cocina/actualizar',      'Backend\Procedure::updateMaterialCocina');
});