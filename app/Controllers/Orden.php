<?php

namespace App\Controllers;

use App\Controllers\BaseController;
use App\Models\MercadoPagoModel;
use App\Models\Frontend\ProductoModel;
use App\Models\Backend\AdminModel;

/**
 * Orden — Maneja el webhook de Mercado Pago y el checkout.
 *
 * SEGURIDAD: La llave de acceso se lee desde .env, nunca hardcodeada.
 */
class Orden extends BaseController
{
    protected MercadoPagoModel $mercadoPagoModel;
    protected ProductoModel    $productoModel;
    protected AdminModel       $adminModel;

    public function __construct()
    {
        $this->mercadoPagoModel = new MercadoPagoModel();
        $this->productoModel    = new ProductoModel();
        $this->adminModel       = new AdminModel();
    }

    /**
     * Webhook de Mercado Pago.
     * Mercado Pago llama aquí cuando se confirma un pago.
     * Actualiza el estado del pedido y descuenta inventario.
     * 
     * Documentación: https://www.mercadopago.com.ar/developers/es/docs/checkout-pro/additional-features/webhooks
     */
    public function webhook()
    {
        $body = file_get_contents('php://input');
        $data = json_decode($body);

        $this->response->setStatusCode(200);

        // Validación básica
        if (empty($data)) {
            return $this->response->setBody('Invalid webhook data');
        }

        // Mercado Pago envía notificaciones en este formato:
        // {
        //   "id": 123456789,
        //   "live_mode": true,
        //   "type": "payment",
        //   "date_created": "2024-01-15T10:30:00.000-04:00",
        //   "user_id": 1234567890,
        //   "resource": "/v1/payments/1234567890",
        //   "topic": "payment"
        // }

        if ($data->type === 'payment' && $data->topic === 'payment') {
            // Obtener ID del pago desde el recurso
            $payment_id = basename($data->resource);
            
            if ($payment_id) {
                // Obtener detalles del pago desde Mercado Pago
                $payment_details = $this->_getPaymentDetails($payment_id);
                
                if ($payment_details && isset($payment_details->status)) {
                    // Si el pago fue aprobado
                    if ($payment_details->status === 'approved') {
                        $orderId = $payment_details->external_reference ?? null;
                        
                        if ($orderId) {
                            try {
                                // Actualizar estado de la orden
                                $this->productoModel->updateStatus($orderId, 1);

                                // Descontar inventario
                                $cuantity = $this->productoModel->mTotalPurchaseProduct($orderId, 1);
                                foreach ($cuantity as $item) {
                                    $this->adminModel->descontarInventarioPorOrden(
                                        $item['producto'],
                                        $item['cantidad']
                                    );
                                }

                                log_message('info', 'Pago confirmado - Orden: ' . $orderId . ', Pago ID: ' . $payment_id);
                            } catch (\Exception $e) {
                                log_message('error', 'Error actualizando orden ' . $orderId . ': ' . $e->getMessage());
                            }
                        }
                    }
                    // También manejar otros estados si es necesario
                    elseif ($payment_details->status === 'rejected') {
                        log_message('warning', 'Pago rechazado - Pago ID: ' . $payment_id);
                    }
                    elseif ($payment_details->status === 'pending') {
                        log_message('info', 'Pago pendiente - Pago ID: ' . $payment_id);
                    }
                }
            }
        }

        return $this->response->setBody('ok');
    }

    /**
     * Obtener detalles de un pago desde Mercado Pago
     * Usa el Access Token configurado
     */
    private function _getPaymentDetails($payment_id)
    {
        try {
            $accessToken = env('MERCADO_PAGO_ACCESS_TOKEN');
            $url = "https://api.mercadopago.com/v1/payments/{$payment_id}";
            
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, $url);
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Authorization: Bearer ' . $accessToken,
                'Content-Type: application/json',
            ]);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            
            $response = curl_exec($ch);
            $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);
            
            if ($http_code === 200) {
                return json_decode($response);
            }
            
            log_message('warning', 'Error obteniendo detalles del pago: HTTP ' . $http_code);
            return null;
            
        } catch (\Exception $e) {
            log_message('error', 'Error en _getPaymentDetails: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Página de éxito después del pago
     */
    public function success()
    {
        return redirect()->to('/');
    }

    /**
     * Página de error en el pago
     */
    public function failure()
    {
        return redirect()->to('/');
    }

    /**
     * Página de pago pendiente
     */
    public function pending()
    {
        return redirect()->to('/');
    }
}
