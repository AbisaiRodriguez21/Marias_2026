<?php

namespace App\Controllers\Frontend\Customer;

use App\Controllers\BaseController;
use App\Models\Frontend\ProductoModel;
use App\Libraries\Cart;

/**
 * Products — API AJAX del carrito y gestión de órdenes.
 */
class Products extends BaseController
{
    protected ProductoModel $productoModel;
    protected Cart          $cart;
    protected string        $fecha;

    public function __construct()
    {
        $this->productoModel = new ProductoModel();
        $this->cart          = new Cart();
        $this->fecha         = date('Y-m-d G:i:s');
        // MercadoPagoModel se instancia lazy en getDataPayment()
        // para no crashear si el SDK no está instalado
    }

    /** Lista de productos disponibles */
    public function getProducts()
    {
        $products = $this->productoModel->getProducts();
        $response = [
            'productos' => empty($products) ? 'vacio' : $products,
            'carrito'   => $this->cart->contents(),
        ];
        return $this->response->setJSON($response);
    }

    /** Agregar producto al carrito */
    public function addCart()
    {
        try {
            $id      = (int) $this->request->getPost('id');
            $product = $this->productoModel->getProductsId($id);

            if (! $product) {
                return $this->response->setJSON(['error' => 'Producto no encontrado']);
            }

            // PHP 8: explode requiere string — $imagenes puede ser null si el producto no tiene imágenes
            $pictures = explode(',', $product->imagenes ?? '');

            $data = [
                'id'      => $id,
                'qty'     => 1,
                'price'   => (float) ($product->precio ?? 0),
                'name'    => $product->nombre ?? 'Producto',
                'modelo'  => $product->modelo ?? '',
                'img'     => $pictures[0] ?? '',
                'status'  => '1',
            ];

            $this->cart->insert($data);
            return $this->response->setJSON('agregado');

        } catch (\Throwable $e) {
            log_message('error', 'addCart(): ' . $e->getMessage());
            return $this->response->setJSON(['error' => $e->getMessage()]);
        }
    }

    /** Resumen del carrito (cantidad e importe) */
    public function dataCart()
    {
        // GET público — solo devuelve totales del carrito en sesión, sin datos sensibles
        $data = [
            'numItems'   => $this->cart->totalItems(),
            'priceTotal' => $this->cart->total(),
        ];
        return $this->response->setJSON($data);
    }

    /** Contenido del carrito filtrado por id */
    public function contentCart()
    {
        $dni  = $this->request->getPost('dni');
        $cartContents = array_values($this->cart->contents());
        $data = ['sinValor'];

        foreach ($cartContents as $item) {
            if (($item['id'] ?? null) == $dni) {
                $data = [$item];
                break;
            }
        }

        return $this->response->setJSON($data);
    }

    /** Eliminar ítem del carrito */
    public function deleteItemCart()
    {
        $rowid = $this->request->getPost('rowid');
        $this->cart->update(['rowid' => $rowid, 'qty' => 0]);
        return $this->response->setJSON('success');
    }

    /** Generar número de orden */
    private function numberOrder(): string
    {
        $resultId = $this->productoModel->getId();
        $string   = 'M00000';
        $value    = ! empty($resultId->id_compra) ? $resultId->id_compra : 1;
        for ($i = 0; $i <= $value; $i++) {
            $string++;
        }
        return $string . '0' . date('s');
    }

    /**
     * Guardar orden — 4 tipos de entrega:
     *   todoDomicilio | todoMarias | domicilioIndividual | mariasIndividual
     */
    public function entregaProductos()
    {
        $post = $this->request->getPost();

        // ── Manejo de subida de foto ──────────────────────────────────────────
        $fileName = '';
        $imgFile  = $this->request->getFile('picture');

        if ($imgFile && $imgFile->isValid() && ! $imgFile->hasMoved()) {
            $newName  = $imgFile->getRandomName();
            $imgFile->move(FCPATH . 'assets/img/domicilio/', $newName);
            $fileName = $newName;
        }

        $cart = $this->cart->contents();

        $data = [
            'rowid'                    => $post['idrowCart']             ?? '',
            'idProducto'               => $post['idProduct']             ?? '',
            'cantidad'                 => $post['productQuantity']        ?? 1,
            'diaEntrega'               => $post['dayEntrega']            ?? '',
            'horaEntrega'              => $post['hourEntrega']           ?? '',
            'hourEntregaSpecial'       => $post['hourEntregaSpecial']    ?? '',
            'cliente'                  => $post['nameCliente']           ?? '',
            'telefono'                 => $post['phoneCliente']          ?? '',
            'personaEntregar'          => $post['namePersonEntrega']     ?? '',
            'telefonoPersonaEntrega'   => $post['phonePersonEntrega']    ?? '',
            'nota'                     => $post['noteArreglo']           ?? '',
            'direccion'                => $post['direccionCliente']      ?? '',
            'costoEnvio'               => $post['cosEnvio']              ?? 0,
            'geolocalizacion'          => $post['ubicacion']             ?? '',
            'confirmacionDomicilio'    => $post['confirmacionDomicilio'] ?? '',
            'detalleExteriorDomicilio' => $post['detalleExteriorDomicilio'] ?? '',
            'descripcionDomicilio'     => $post['descriptionDomicilio']  ?? '',
            'fecha_registro'           => $this->fecha,
            'tipoEntrega'              => $post['tipoEntrega']           ?? '',
            'file'                     => $fileName,
            'mailCliente'              => $post['mailCliente']           ?? '',
            'orden'                    => $this->numberOrder(),
        ];

        $message = [];

        switch ($data['tipoEntrega']) {
            case 'domicilioIndividual':
                $response = $this->productoModel->saveShopping3($data);
                $message  = $this->_buildCartResponse($response, $data['rowid'], 'allHomeOn');
                break;

            case 'mariasIndividual':
                $response = $this->productoModel->saveShopping4($data);
                $message  = $this->_buildCartResponse($response, $data['rowid'], 'mariasIndividual');
                break;

            case 'todoDomicilio':
                [$idArray, $cantArray] = $this->_extractCartItems($cart);
                $data['idProducto']   = $idArray;
                $data['cantidad']     = $cantArray;
                $response = $this->productoModel->saveShopping1($data);
                $message  = $this->_buildCartResponseAll($response, $cart, 'allHome');
                break;

            case 'todoMarias':
                [$idArray, $cantArray] = $this->_extractCartItems($cart);
                $data['idProducto']   = $idArray;
                $data['cantidad']     = $cantArray;
                $response = $this->productoModel->saveShopping2($data);
                $message  = $this->_buildCartResponseAll($response, $cart, 'allMarias');
                break;

            default:
                $message = ['status' => 'error', 'type' => 'desconocido'];
        }

        return $this->response->setJSON($message);
    }

    /** Inicializar el pago con Mercado Pago */
    public function getDataPayment()
    {
        // Instanciar MercadoPagoModel de forma lazy
        // SDK instalada: mercadopago/dx-php v2.6.x (API antigua)
        if (! class_exists('MercadoPago\SDK')) {
            return $this->response->setJSON([
                'status'  => 'error',
                'message' => 'SDK de Mercado Pago no instalado. Ejecuta: composer require mercadopago/dx-php'
            ]);
        }
        $mercadoPagoModel = new \App\Models\MercadoPagoModel();

        $orden    = $this->request->getPost('orden');
        $response = $this->productoModel->getPaymentData($orden);
        $check    = $this->productoModel->mConsultExistPay($orden);

        // Obtener items del carrito
        $cart = $this->cart->contents();

        // Crear preferencia en Mercado Pago
        $mp_response = $mercadoPagoModel->createCheckoutPreference(
            $response->numeroOrden,
            $response->cliente,
            $response->email,
            $cart,
            $response->subtotal
        );

        if (!$mp_response['success']) {
            return $this->response->setJSON(['status' => 'error', 'message' => $mp_response['error']]);
        }

        $data = [
            'orden'        => $response->numeroOrden,
            'subtotal'     => $response->subtotal,
            'fecha'        => $this->fecha,
            'mercadoPagoId' => $mp_response['preference_id'],
            'init_point'   => $mp_response['init_point'],
        ];

        if ($check > 0) {
            $register = true;
        } else {
            $register = $this->productoModel->registerPay($data);
        }

        $msg = $register 
            ? ['status' => 'success', 'init_point' => $mp_response['init_point']] 
            : ['status' => 'error'];
        return $this->response->setJSON($msg);
    }

    /** Verificar número de seguimiento del cliente */
    public function verificarSeguimiento()
    {
        $id       = $this->request->getPost('dni');
        $response = $this->productoModel->validarSeguimiento($id);

        if ($response['login'] === true && $response['data']->statusRegistro === '1') {
            $data = $this->productoModel->dataClient($id);
            session()->set([
                'dni'       => $id,
                'name'      => $data->nombreCliente,
                'logged_in' => true,
            ]);
            $msg = 'success';
        } elseif (isset($response['data']->statusRegistro) && $response['data']->statusRegistro === '0') {
            $msg = 'warning';
        } else {
            $msg = 'error';
        }

        return $this->response->setJSON($msg);
    }

    /** Logout del cliente */
    public function signOff()
    {
        if (! $this->request->isAJAX()) {
            throw new \CodeIgniter\Exceptions\PageNotFoundException();
        }
        session()->remove('logged_in');
        return $this->response->setJSON('success');
    }

    /** Callback de Conekta después del pago */
    public function payStatus(string $id)
    {
        if (! $id) {
            throw new \CodeIgniter\Exceptions\PageNotFoundException();
        }

        $status = $this->productoModel->updatePayment($id);

        $view = ($status === 'success') ? 'frontend/customer/exito' : 'frontend/customer/error';
        $page = ['page' => view($view), 'Pago_status' => 'Exito'];
        return view('frontend/customer/paso1', $page);
    }

    /** Subir comprobante de pago (baucher) */
    public function uploadBaucher()
    {
        $file = $this->request->getFile('baucherFile');

        if (! $file || ! $file->isValid()) {
            return $this->response->setJSON(['error' => 'Archivo inválido']);
        }

        $newName = session()->get('dni') . '.' . $file->getExtension();
        $file->move(FCPATH . 'assets/img/baucher/', $newName, true);

        $data     = ['file' => $newName, 'dni' => session()->get('dni')];
        $response = $this->productoModel->uploadBaucher($data);

        return $this->response->setJSON($response);
    }

    // ─── Helpers privados ─────────────────────────────────────────────────────

    private function _extractCartItems(array $cart): array
    {
        $ids  = [];
        $qtys = [];
        foreach ($cart as $item) {
            $ids[]  = $item['id'];
            $qtys[] = $item['qty'];
        }
        return [$ids, $qtys];
    }

    private function _buildCartResponse(array $response, string $rowid, string $type): array
    {
        if ($response['status'] === 'success') {
            $this->cart->update(['rowid' => $rowid, 'status' => 0, 'qty' => 0]);
            $remaining = array_sum(array_column($this->cart->contents(), 'status'));
            if ($remaining === 0) {
                session()->remove('registerOrden');
            }
            return ['status' => 'success', 'type' => $type, 'statusCart' => $remaining, 'numOrder' => $response['numOrden']];
        }
        return ['status' => 'error', 'type' => $type, 'statusCart' => 0, 'numOrder' => $response['numOrden']];
    }

    private function _buildCartResponseAll(array $response, array $cart, string $type): array
    {
        if ($response['status'] === 'success') {
            foreach ($cart as $item) {
                $this->cart->update(['rowid' => $item['rowid'], 'status' => 0, 'qty' => 0]);
            }
            $remaining = array_sum(array_column($this->cart->contents(), 'status'));
            if ($remaining === 0) {
                session()->remove('registerOrden');
            }
            return ['status' => 'success', 'type' => $type, 'statusCart' => $remaining, 'numOrder' => $response['numOrden']];
        }
        return ['status' => 'error', 'type' => $type, 'statusCart' => 0, 'numOrder' => $response['numOrden']];
    }
}
