<?php

namespace App\Controllers\Backend;

use App\Controllers\BaseController;
use App\Models\Backend\AdminModel;
use App\Models\Backend\ProductionHelperModel;
use App\Models\Frontend\ProductoModel;

/**
 * Procedure — API AJAX del panel de administración.
 * Todos los métodos responden JSON.
 * Protegido por filtro 'authAdmin' declarado en Routes.php.
 */
class Procedure extends BaseController
{
    protected AdminModel            $adminModel;
    protected ProductionHelperModel $productionModel;
    protected ProductoModel         $productoModel;

    public function __construct()
    {
        $this->adminModel      = new AdminModel();
        $this->productionModel = new ProductionHelperModel();
        $this->productoModel   = new ProductoModel();
    }

    // ─── Helper privado ───────────────────────────────────────────────────────

    private function json(mixed $data)
    {
        return $this->response->setJSON($data);
    }

    private function statusMsg(bool $ok, array $extra = [])
    {
        return $this->json(array_merge(['status' => $ok ? 'success' : 'error'], $extra));
    }

    private function post(string $key): string
    {
        return (string) $this->request->getPost($key);
    }

    // ─── Compras ──────────────────────────────────────────────────────────────

    public function listaCompras()          { return $this->json(['data' => $this->adminModel->obtenerCompras()]); }
    public function listaComprasSinEntregar(){ return $this->json(['data' => $this->adminModel->obtenerComprasSinEntregar()]); }
    public function listaComprasRuta()      { return $this->json(['data' => $this->adminModel->obtenerComprasRuta()]); }
    public function listaComprasSinPagar()  { return $this->json(['data' => $this->adminModel->obtenerComprasSinPagar()]); }

    public function updateDataClient()
    {
        $data = [
            'modelo'      => $this->post('selectModel'),
            'orden'       => $this->post('inputOrder'),
            'nombre'      => $this->post('inputName'),
            'phone'       => $this->post('inputPhone'),
            'nota'        => $this->post('areaNota'),
            'deliverDay'  => $this->post('inputDayEntrega'),
            'deliverHour' => $this->post('inputHourEntrega'),
        ];
        return $this->json($this->adminModel->updateDataClient($data) ? 'success' : 'error');
    }

    public function duplicaNoOrden()
    {
        $data = [
            'orden'       => $this->post('numeroOrdenDuplica'),
            'diaEntrega'  => $this->post('diaEntregaDuplica'),
            'horaEntrega' => $this->post('horaEntregaDuplica'),
        ];
        return $this->json($this->adminModel->duplicaOrden($data));
    }

    public function duplicaNoOrdenSinEntregar()
    {
        $data = [
            'orden'       => $this->post('numeroOrdenDuplicaSinEntregar'),
            'diaEntrega'  => $this->post('diaEntregaDuplicaSinEntregar'),
            'horaEntrega' => $this->post('horaEntregaDuplicaSinEntregar'),
        ];
        return $this->json($this->adminModel->duplicaOrden($data));
    }

    public function duplicaNoOrdenSinPagar()
    {
        $data = [
            'orden'       => $this->post('numeroOrdenDuplicaSinPagar'),
            'diaEntrega'  => $this->post('diaEntregaDuplicaSinPagar'),
            'horaEntrega' => $this->post('horaEntregaDuplicaSinPagar'),
        ];
        return $this->json($this->adminModel->duplicaOrden($data));
    }

    public function getBuySpecific()
    {
        $data = ['orden' => $this->post('orden'), 'model' => $this->post('model')];
        return $this->json($this->adminModel->getBuySpecific($data));
    }

    public function deleteItemBuy()
    {
        return $this->statusMsg($this->adminModel->mDeleteItemBuy($this->post('numOrden')));
    }

    // ─── Productos ────────────────────────────────────────────────────────────

    public function insertProduct()
    {
        $data = [
            'name'        => $this->post('nameProduct'),
            'model'       => $this->post('modelProduct'),
            'price'       => $this->post('priceProduct'),
            'description' => $this->post('descriptionProduct'),
            'public'      => $this->post('publicateProduct'),
            'almacen'     => $this->post('almacenProduct'),
            'imagen'      => [],
        ];

        $files = $this->request->getFiles();

        if (! empty($files['imageModel'])) {
            foreach ($files['imageModel'] as $file) {
                if ($file->isValid() && ! $file->hasMoved()) {
                    $newName = $file->getRandomName();
                    $file->move(FCPATH . 'assets/img/modelos/', $newName);
                    $data['imagen'][] = $newName;
                } else {
                    $data['imagen'][] = 'nopreview.jpg';
                }
            }
        }

        return $this->json($this->adminModel->insertProducts($data));
    }

    public function updateItemProduct()
    {
        $data = [
            'dni'         => $this->post('dniUpdate'),
            'name'        => $this->post('nameProductUpdate'),
            'model'       => $this->post('modelProductUpdate'),
            'price'       => $this->post('priceProductUpdate'),
            'description' => $this->post('descriptionProductUpdate'),
            'public'      => $this->post('publicateProductUpdate'),
            'almacen'     => $this->post('almacenProductUpdate'),
        ];
        return $this->statusMsg($this->adminModel->updateProducts($data));
    }

    public function addNewPicture()
    {
        $dni     = (int) $this->post('dni');
        $picture = ['imagen' => []];

        $files = $this->request->getFiles();

        if (! empty($files['picture'])) {
            foreach ($files['picture'] as $file) {
                if ($file->isValid() && ! $file->hasMoved()) {
                    $newName = $file->getRandomName();
                    $file->move(FCPATH . 'assets/img/modelos/', $newName);
                    $picture['imagen'][] = $newName;
                }
            }
        }

        return $this->json($this->adminModel->mAddNewPicture($dni, $picture));
    }

    public function dropPictureProduct()
    {
        $dni     = $this->post('dni');
        $picture = $this->post('picture');

        $filePath = FCPATH . 'assets/img/modelos/' . $picture;
        $deleted  = is_file($filePath) ? unlink($filePath) : false;

        if ($deleted) {
            return $this->statusMsg($this->adminModel->dropPictureProduct((int) $dni));
        }
        return $this->json(['status' => 'errorDropPicture']);
    }

    public function dropItemProduct()
    {
        $imgs = explode(',', $this->post('img'));
        $dni  = (int) $this->post('dni');

        if ($this->adminModel->dropProduct($dni)) {
            if ($imgs[0] !== 'nopreview.jpg') {
                foreach ($imgs as $img) {
                    $filePath = FCPATH . 'assets/img/modelos/' . $img;
                    if (is_file($filePath)) {
                        unlink($filePath);
                    }
                }
            }
            return $this->json(['status' => 'success', 'deleteImg' => true]);
        }
        return $this->json(['status' => 'error', 'deleteImg' => false]);
    }

    // ─── Pagos ────────────────────────────────────────────────────────────────

    public function listaPagos()
    {
        return $this->json(['data' => $this->adminModel->obtenerPagos()]);
    }

    public function updatePayClient()
    {
        $data = [
            'status'  => $this->post('status'),
            'noOrden' => $this->post('dni'),
        ];

        // Verificar stock
        $cuantity = $this->productoModel->mTotalPurchaseProduct($data['noOrden'], 1);
        foreach ($cuantity as $item) {
            if ($item['cantidad'] > $item['almacen']) {
                return $this->json(['status' => 'warning', 'message' => 'No hay producto suficiente en almacén']);
            }
        }

        return $this->statusMsg($this->adminModel->updatePay($data, $cuantity));
    }

    // ─── Pedidos incompletos ──────────────────────────────────────────────────

    public function buyIncompleted()
    {
        return $this->json(['data' => $this->adminModel->getBuyIncompleted()]);
    }

    public function freePayment()
    {
        $order    = $this->post('orden');
        $getTotal = $this->productoModel->getPaymentData($order);
        return $this->statusMsg($this->adminModel->mFreePayment([
            'dni'      => $order,
            'subtotal' => $getTotal->subtotal,
        ]));
    }

    public function dropBuyIncompleted()
    {
        return $this->statusMsg($this->adminModel->mDropBuyIncompleted($this->post('orden')));
    }

    // ─── Usuarios ─────────────────────────────────────────────────────────────

    public function getUsers()
    {
        return $this->json(['data' => $this->adminModel->mGetUsers()]);
    }

    public function addUser()
    {
        $data = [
            'typeUser'  => $this->post('typeUser'),
            'name'      => $this->post('nameUser'),
            'firstName' => $this->post('firstName'),
            'lastName'  => $this->post('lastName'),
            'email'     => $this->post('emailUser'),
            'phone'     => $this->post('phoneUser'),
            'pass'      => $this->post('passUser'),
        ];
        return $this->statusMsg($this->adminModel->mAddUser($data));
    }

    public function updateUser()
    {
        $data = [
            'dni'       => $this->post('inpDniUser'),
            'typeUser'  => $this->post('typeUserUpdate'),
            'name'      => $this->post('nameUserUpdate'),
            'firstName' => $this->post('firstNameUpdate'),
            'lastName'  => $this->post('lastNameUpdate'),
            'email'     => $this->post('emailUserUpdate'),
            'phone'     => $this->post('phoneUserUpdate'),
            'pass'      => $this->post('passUserUpdate'),
        ];
        return $this->statusMsg($this->adminModel->mUpdateUser($data));
    }

    // ─── Rutas y entregas ─────────────────────────────────────────────────────

    public function addRoute()
    {
        $data = [
            'chofer'    => $this->post('driverRoute'),
            'nameRoute' => $this->post('nameRoute'),
            'location'  => $this->post('locationRoute'),
            'note'      => $this->post('noteRoute'),
        ];
        return $this->json($this->adminModel->addRoute($data));
    }

    public function listDeliver()
    {
        return $this->json(['data' => $this->adminModel->mListDeliver()]);
    }

    public function addDeliver()
    {
        $data = [
            'order' => $this->request->getPost('data1'),
            'rute'  => $this->post('data2'),
        ];
        return $this->json($this->adminModel->insertDeliver($data));
    }

    public function removeDeliveryAssignment()
    {
        try {
            return $this->json(['success' => $this->adminModel->removeDeliveryAssignment((int) $this->post('daId'))]);
        } catch (\Exception $e) {
            return $this->json(['success' => false]);
        }
    }

    public function activeEntrega()
    {
        return $this->statusMsg($this->adminModel->mActiveEntrega($this->post('order')));
    }

    // ─── Horarios de entrega ──────────────────────────────────────────────────

    public function deliveryTimesList()
    {
        return $this->json(['data' => $this->adminModel->getDeliveryTimes()]);
    }

    public function saveDeliveryTime()
    {
        $data = [
            'id'        => $this->post('dtId'),
            'group'     => $this->post('dtGroup'),
            'startTime' => $this->post('dtStartTime'),
            'endTime'   => $this->post('dtEndTime'),
            'active'    => $this->post('dtActive'),
        ];

        if ($this->post('dtSetDeliveryPlace') == 1) {
            $data['location']     = $this->post('dtDeliveryLocation');
            $data['deliveryCost'] = $this->post('dtDeliveryCost');
        } else {
            $data['location']     = '';
            $data['deliveryCost'] = 0;
        }

        try {
            $result = (intval($data['id']) > 0)
                ? $this->adminModel->updateDeliveryTime($data)
                : $this->adminModel->insertDeliveryTime($data);
            return $this->statusMsg($result);
        } catch (\Exception $e) {
            return $this->statusMsg(false);
        }
    }

    public function deleteDeliveryTime()
    {
        $id = (int) $this->post('dtId');
        if ($id <= 0) {
            return $this->statusMsg(false);
        }
        try {
            return $this->statusMsg($this->adminModel->deleteDeliveryTime(['id' => $id]));
        } catch (\Exception $e) {
            return $this->statusMsg(false);
        }
    }

    // ─── Helper de producción ─────────────────────────────────────────────────

    public function getProductsByDeliveryTypeDateAndHour()
    {
        try {
            return $this->json([
                'data'    => $this->productionModel->getProductsByDeliveryTypeDateAndHour(
                    $this->post('dType'),
                    $this->post('dDate'),
                    $this->post('dStartHour'),
                    $this->post('dFinishHour')
                ),
                'success' => true,
            ]);
        } catch (\Exception $e) {
            return $this->json(['success' => false]);
        }
    }

    public function updateProductionUnits()
    {
        try {
            return $this->json([
                'success' => $this->productionModel->updateProductionUnits(
                    (int) $this->post('productionHelperId'),
                    (int) $this->post('productId'),
                    (int) $this->post('units')
                ),
            ]);
        } catch (\Exception $e) {
            return $this->json(['success' => false]);
        }
    }

    // ─── Descripciones de productos ───────────────────────────────────────────

    public function getProductsDescription()
    {
        try {
            return $this->json(['data' => $this->productionModel->getProductsDescriptions(), 'success' => true]);
        } catch (\Exception $e) {
            return $this->json(['success' => false]);
        }
    }

    public function saveProductsDescription()
    {
        try {
            $data   = $this->request->getPost('data');
            $result = (intval($data['descriptionId']) <= 0)
                ? $this->productionModel->insertProductDescription($data)
                : $this->productionModel->updateProductDescription($data);
            return $this->json(['success' => $result]);
        } catch (\Exception $e) {
            return $this->json(['success' => false]);
        }
    }

    public function getProductMaterials()
    {
        try {
            return $this->json([
                'data'    => $this->productionModel->getProductMaterials((int) $this->post('productId')),
                'success' => true,
            ]);
        } catch (\Exception $e) {
            return $this->json(['success' => false]);
        }
    }

    public function saveProductMaterials()
    {
        try {
            return $this->json(['success' => $this->productionModel->saveProductMaterials($this->request->getPost('data'))]);
        } catch (\Exception $e) {
            return $this->json(['success' => false]);
        }
    }

    // ─── Ordenamiento de productos ────────────────────────────────────────────

    public function saveSortedProducts()
    {
        try {
            return $this->json(['success' => $this->adminModel->updateSortedProducts($this->request->getPost('sorted'))]);
        } catch (\Exception $e) {
            return $this->json(['success' => false]);
        }
    }

    // ─── Mapa completo ────────────────────────────────────────────────────────

    public function getAllDeliveriesToFullMap()
    {
        try {
            return $this->json(['data' => $this->adminModel->getAllDeliveriesToFullMap(), 'success' => true]);
        } catch (\Exception $e) {
            return $this->json(['success' => false]);
        }
    }

    // ─── Unidades de medida ───────────────────────────────────────────────────

    public function getUnidadMedida()   { return $this->json(['data' => $this->adminModel->mGetUnidadMedida()]); }

    public function addUnidadMedida()
    {
        $data = ['clave' => $this->post('clave'), 'descripcion' => $this->post('descripcion')];
        return $this->statusMsg($this->adminModel->mAddUnidadMedida($data));
    }

    public function updateUnidadMedida()
    {
        $data = [
            'idUDM'       => $this->post('id_umdUpdate'),
            'clave'       => $this->post('claveUpdate'),
            'descripcion' => $this->post('descripcionUpdate'),
            'activo'      => $this->post('statusActivoUDMUpdate'),
        ];
        return $this->statusMsg($this->adminModel->mUpdateUnidadMedida($data));
    }

    // ─── Inventario ───────────────────────────────────────────────────────────

    public function getInventario()     { return $this->json(['data' => $this->adminModel->mGetInventario()]); }

    public function addInventario()
    {
        $data = [
            'descripcion'     => $this->post('descripcion'),
            'cantidad_fisica' => $this->post('cantidad_fisica'),
            'maximo'          => $this->post('maximo'),
            'minimo'          => $this->post('minimo'),
            'id_udm'          => $this->post('id_udm'),
            'ingrediente'     => $this->post('ingrediente'),
            'DetallePepara'   => $this->post('DetallePepara'),
        ];
        return $this->statusMsg($this->adminModel->mAddInventario($data));
    }

    public function updateInventario()
    {
        $data = [
            'id_item'         => $this->post('id_itemUpdate'),
            'descripcion'     => $this->post('descripcionUpdate'),
            'cantidad_fisica' => $this->post('cantidad_fisicaUpdate'),
            'activo'          => $this->post('id_statusUpdate'),
            'ingrediente'     => $this->post('IngredienteUpdate'),
            'DetallePepara'   => $this->post('DetallePeparaUpdate'),
            'id_udm'          => $this->post('id_udmUpdate'),
            'maximo'          => $this->post('maximoUpdate'),
            'minimo'          => $this->post('minimoUpdate'),
        ];
        return $this->statusMsg($this->adminModel->mUpdateInventario($data));
    }

    // ─── Incidencias ──────────────────────────────────────────────────────────

    public function getIncidencia()     { return $this->json(['data' => $this->adminModel->mGetIncidencia()]); }

    public function addIncidencia()
    {
        $data = [
            'id_item'  => $this->post('id_item'),
            'detalle'  => $this->post('detalle'),
            'cantidad' => $this->post('cantidad'),
        ];
        return $this->statusMsg($this->adminModel->mAddIncidencia($data));
    }

    public function updateIncidencia()
    {
        $data = [
            'id_item'       => $this->post('id_itemUpdate'),
            'detalles'      => $this->post('detalleUpdate'),
            'cantidad'      => $this->post('cantidadUpdate'),
            'activo'        => '',
            'id_incidencia' => '',
        ];
        return $this->statusMsg($this->adminModel->mUpdateIncidencia($data));
    }

    // ─── Expirar / cancelar ───────────────────────────────────────────────────

    public function getExpira()         { return $this->json(['data' => $this->adminModel->getExpira()]); }

    public function updateCancelPed()   { return $this->statusMsg($this->adminModel->mUpdatePedido($this->post('orden'))); }

    // ─── Ingredientes ─────────────────────────────────────────────────────────

    public function getDetalleIngProd()
    {
        return $this->json(['data' => $this->adminModel->get_DetallesProducts((int) $this->post('id_prod'))]);
    }

    public function getIngProd()
    {
        return $this->json(['data' => $this->adminModel->getIngProd((int) $this->post('idItem'))]);
    }

    public function dropDetalleProd()
    {
        $data = ['id_producto' => $this->post('idProdDrop'), 'id_item' => $this->post('idItemDrop')];
        return $this->statusMsg($this->adminModel->mDropDetalleProd($data));
    }

    public function dropSubInv()
    {
        $data = ['id_ItemIngrediente' => $this->post('id_ItemIngrediente'), 'id_item' => $this->post('idItemDrop')];
        return $this->statusMsg($this->adminModel->mDropSubInv($data));
    }

    public function getIngredienteProd(){ return $this->json(['data' => $this->adminModel->mGetIngredienteProducto()]); }

    public function addIngredientes()
    {
        $data = [
            'id_item'    => $this->post('selectArticulos'),
            'id_producto'=> $this->post('id_prod'),
            'cantidad'   => $this->post('cantidadElemento'),
        ];
        return $this->statusMsg($this->adminModel->mAddIngredientes($data));
    }

    public function addSubInv()
    {
        $data = [
            'id_ItemIngrediente' => $this->post('selectArticulos'),
            'idItem'             => $this->post('idItem'),
            'cantidad'           => $this->post('cantidadElemento'),
        ];
        return $this->statusMsg($this->adminModel->mAddSubInv($data));
    }

    public function updateIngredientes()
    {
        // Nota CI3 tenía m_updateIngredientes pero no existía en M_admin — se agrega en AdminModel si falta
        $data = [
            'id_item'     => $this->post('id_itemUpdate'),
            'id_producto' => $this->post('id_productoUpdate'),
            'cantidad'    => $this->post('cantidadUpdate'),
        ];
        return $this->statusMsg((bool) \Config\Database::connect()->query(
            "UPDATE ingrediente_producto SET cantidad = ? WHERE id_item = ? AND id_producto = ?",
            [$data['cantidad'], $data['id_item'], $data['id_producto']]
        ));
    }

    // ─── Materiales ───────────────────────────────────────────────────────────

    public function getmaterualfull()   { return $this->json(['data' => $this->adminModel->mGetmaterualfull()]); }
    public function mGetmaterualfull()  { return $this->json(['data' => $this->adminModel->mGetmaterualfull()]); }
    public function mGetmaterualpagado(){ return $this->json(['data' => $this->adminModel->getMaterialPagadoByHour('00:00', '23:59', 'all')]); }

    // Horarios fijos por turno (domicilio)
    public function mGetmaterualpagadoH1(){ return $this->json(['data' => $this->adminModel->getMaterialPagadoByHour('07:00', '10:30', 'domicilio')]); }
    public function mGetmaterualpagadoH2(){ return $this->json(['data' => $this->adminModel->getMaterialPagadoByHour('10:31', '15:00', 'domicilio')]); }
    public function mGetmaterualpagadoH3(){ return $this->json(['data' => $this->adminModel->getMaterialPagadoByHour('15:01', '18:00', 'domicilio')]); }

    public function mGetProdEntregados()  { return $this->json(['data' => []]); } // deprecated
    public function mGetProdEntregadosh1(){ return $this->json(['data' => []]); }
    public function mGetProdEntregadosh2(){ return $this->json(['data' => []]); }
    public function mGetProdEntregadosh3(){ return $this->json(['data' => []]); }

    // ─── Cocina ───────────────────────────────────────────────────────────────

    public function activePrepado()       { return $this->statusMsg($this->adminModel->mActivePrepado($this->post('order'))); }
    public function mGetMaterialCocina()  { return $this->json(['data' => $this->adminModel->getMaterialCocina()]); }

    public function updateMaterialCocina()
    {
        $data = [
            'id_item'        => $this->post('id_item'),
            'diaEntrega'     => $this->post('diaEntrega'),
            'horaEntrega'    => $this->post('horaEntrega'),
            'cantidadUpdate' => $this->post('cantidadUpdate'),
        ];
        return $this->statusMsg($this->adminModel->mUpdateMaterialCocina($data));
    }
}
