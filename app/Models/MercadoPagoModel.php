<?php

namespace App\Models;

use CodeIgniter\Model;
use MercadoPago\SDK;
use MercadoPago\Preference;
use MercadoPago\Item;

/**
 * MercadoPagoModel — Integración con Mercado Pago SDK v2.x (dx-php).
 *
 * SEGURIDAD: La llave de acceso se lee desde .env
 *   MERCADO_PAGO_ACCESS_TOKEN=APP_USR_XXXXXXXXXXXXXXXXXXXXXXXXXXXX
 */
class MercadoPagoModel extends Model
{
    public function __construct()
    {
        parent::__construct();

        // Configurar token de Mercado Pago (SDK v2.x)
        SDK::setAccessToken(env('MERCADO_PAGO_ACCESS_TOKEN', ''));
    }

    /**
     * Crear preferencia de pago en Mercado Pago (Checkout Pro).
     * Retorna el init_point (URL del checkout) para redirigir al cliente.
     *
     * @param string $order_id       Número de orden
     * @param string $customer_name  Nombre del cliente
     * @param string $customer_email Email del cliente
     * @param array  $items          Items del carrito
     * @param float  $subtotal       Subtotal
     *
     * @return array ['success' => bool, 'init_point' => string|null, 'preference_id' => string|null, 'error' => string|null]
     */
    public function createCheckoutPreference($order_id, $customer_name, $customer_email, $items, $subtotal)
    {
        try {
            $preference = new Preference();

            // Armar items
            $mp_items = [];

            if (is_array($items) && count($items) > 0) {
                foreach ($items as $item) {
                    $mp_item              = new Item();
                    $mp_item->id          = (string) ($item['id'] ?? $order_id);
                    $mp_item->title       = $item['name'] ?? 'Marías de Chocolate';
                    $mp_item->description = $item['modelo'] ?? 'Producto artesanal de chocolate';
                    $mp_item->quantity    = (int) ($item['qty'] ?? 1);
                    $mp_item->unit_price  = (float) ($item['price'] ?? 0);
                    $mp_item->currency_id = 'MXN';
                    $mp_items[] = $mp_item;
                }
            } else {
                // Item genérico si el carrito está vacío
                $mp_item              = new Item();
                $mp_item->id          = (string) $order_id;
                $mp_item->title       = 'Marías de Chocolate — Pedido ' . $order_id;
                $mp_item->quantity    = 1;
                $mp_item->unit_price  = (float) $subtotal;
                $mp_item->currency_id = 'MXN';
                $mp_items[] = $mp_item;
            }

            $preference->items = $mp_items;

            // Datos del pagador
            $preference->payer = [
                'name'  => $customer_name,
                'email' => $customer_email,
            ];

            // URLs de retorno
            $preference->back_urls = [
                'success' => base_url('orden/success'),
                'failure' => base_url('orden/failure'),
                'pending' => base_url('orden/pending'),
            ];
            $preference->auto_return     = 'approved';
            $preference->external_reference = $order_id;
            $preference->notification_url   = base_url('orden/webhook');

            // Guardar preferencia en Mercado Pago
            $preference->save();

            if ($preference->id) {
                return [
                    'success'       => true,
                    'init_point'    => $preference->init_point,
                    'preference_id' => $preference->id,
                ];
            }

            return [
                'success' => false,
                'error'   => 'Mercado Pago no devolvió un ID de preferencia. Verifica el Access Token.',
            ];

        } catch (\Exception $e) {
            log_message('error', 'Mercado Pago Error: ' . $e->getMessage());
            return [
                'success' => false,
                'error'   => $e->getMessage(),
            ];
        }
    }

    /**
     * Obtener detalles de una preferencia
     */
    public function getPreference($preference_id)
    {
        try {
            return Preference::find_by_id($preference_id);
        } catch (\Exception $e) {
            log_message('error', 'Mercado Pago Error getting preference: ' . $e->getMessage());
            return null;
        }
    }
}
