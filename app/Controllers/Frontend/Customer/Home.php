<?php

namespace App\Controllers\Frontend\Customer;

use App\Controllers\BaseController;
use App\Models\Frontend\ProductoModel;

/**
 * Home — Flujo de compra del cliente.
 * P1 → Productos | P2 → Entrega | P3 → Resumen | pago → Pago
 */
class Home extends BaseController
{
    protected ProductoModel $productoModel;
    protected string $fecha;

    public function __construct()
    {
        $this->productoModel = new ProductoModel();
        $this->fecha         = date('Y-m-d G:i:s');
    }

    private function render(string $moduloVista, array $data, string $title = '', string $paso = '', string $progreso = ''): string
    {
        $page = [
            'page'     => view('frontend/customer/' . $moduloVista, $data),
            'title'    => $title,
            'paso'     => $paso,
            'progreso' => $progreso,
        ];
        return view('frontend/customer/paso1', $page);
    }

    /** Página de inicio del cliente */
    public function index(): string
    {
        return view('frontend/customer/home');
    }

    /** Paso 1 — Catálogo de productos */
    public function P1(): string
    {
        $data['products'] = $this->productoModel->getProducts();
        return $this->render('products', $data, 'Seleccione los productos', 'Paso 1/4', '25%');
    }

    /** Detalle de un producto */
    public function description(int $dni): string
    {
        $data['information'] = $this->productoModel->getProductsId($dni);
        return $this->render('description', $data, 'Descripción');
    }

    /** Paso 2 — Datos de entrega */
    public function P2(): string|\CodeIgniter\HTTP\RedirectResponse
    {
        // Si el carrito está vacío, regresar al catálogo
        $cart = new \App\Libraries\Cart();
        if ($cart->totalItems() === 0) {
            return redirect()->to(base_url('customer/productos'));
        }

        $data['deliveryTimes'] = $this->productoModel->getDeliveryTimes();
        return $this->render('paso2', $data, 'Entrega de productos', 'Paso 2/4', '50%');
    }

    /** Paso 3 — Resumen de compra */
    public function P3(string $identificador): string
    {
        // Verifica que haya segmento extra (orden guardada)
        if (! $this->request->getUri()->getSegment(3)) {
            return redirect()->to(base_url('customer/entrega'));
        }

        $data['resumen'] = $this->productoModel->getProductResumeCustomer($identificador);
        return $this->render('paso3', $data, 'Resumen de compra', 'Paso 3/4', '75%');
    }

    /** Paso 4 — Pago */
    public function pago(string $identificador): string
    {
        if (! $this->request->getUri()->getSegment(3)) {
            return redirect()->to(base_url('customer/productos'));
        }

        $data['resumen'] = $this->productoModel->getProductResume($identificador);
        return $this->render('pago', $data, 'OPCIONES DE PAGO', 'Paso 4/4', '100%');
    }

    /** Vista de login del cliente (por número de seguimiento) */
    public function login(): string
    {
        return view('frontend/customer/login');
    }

    /** Pago con transferencia Bancomer */
    public function bancomer(string $dni): string
    {
        $data['description'] = $this->productoModel->getProductResume($dni);
        return $this->render('metodosPago/bancomer', $data, 'Depósito Bancomer');
    }

    /** Pago en OXXO */
    public function oxxo(string $dni): string
    {
        $data['description'] = $this->productoModel->getProductResume($dni);
        return $this->render('metodosPago/oxxo', $data, 'Pago OXXO');
    }

    /** Seguimiento de pedido (requiere sesión de cliente) */
    public function seguimientoEnvio(): string
    {
        if (! session()->get('logged_in')) {
            return redirect()->to(base_url('customer/home'));
        }

        $search          = session()->get('dni');
        $data['resumen'] = $this->productoModel->getProductResume($search);

        $page = [
            'page'  => view('frontend/customer/seguimiento/seguimiento', $data),
            'title' => 'Seguimiento',
        ];
        return view('frontend/customer/seguimiento/dashboard', $page);
    }

    /** Estado del envío */
    public function statusEnvio(): string
    {
        if (! session()->get('logged_in')) {
            return redirect()->to(base_url('customer/home'));
        }

        $search             = session()->get('dni');
        $data['resumen']    = $this->productoModel->getProductResume($search);
        $data['evidence']   = $this->productoModel->mGetEvidence($search);

        $page = [
            'page'  => view('frontend/customer/seguimiento/envio', $data),
            'title' => 'Estado envío',
        ];
        return view('frontend/customer/seguimiento/dashboard', $page);
    }

    /** Detalle de un ítem del pedido */
    public function detail(string $model, string $orden): string
    {
        $data          = ['model' => urldecode($model), 'orden' => $orden];
        $send['data']  = $this->productoModel->getDetail($data);

        $page = [
            'page'  => view('frontend/customer/seguimiento/detail', $send),
            'title' => 'Detalle',
        ];
        return view('frontend/customer/seguimiento/dashboard', $page);
    }

    /** Pantalla de error de pago */
    public function errorPay(): string
    {
        $page = [
            'page'        => view('frontend/customer/error'),
            'Pago_status' => 'Error',
        ];
        return view('frontend/customer/paso1', $page);
    }

    /** Calculadora de costo de envío */
    public function mapa(): string
    {
        $page = [
            'page'  => view('frontend/customer/calCost'),
            'title' => 'Calcular Costo Envío',
        ];
        return view('frontend/customer/paso1', $page);
    }
}
