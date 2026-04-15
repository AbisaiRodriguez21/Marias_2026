<?php

namespace App\Libraries;

/**
 * Cart — Librería de carrito de compras para CI4.
 *
 * Uso:
 *   $cart = new \App\Libraries\Cart();
 *   $cart->insert($data);
 *   $cart->contents();
 *   $cart->total();
 */
class Cart
{
    protected string $sessionKey = 'ci_cart';

    // ─── Insertar ítem ────────────────────────────────────────────────────────
    public function insert(array $item): string|false
    {
        if (empty($item['id']) || empty($item['qty']) || empty($item['price']) || empty($item['name'])) {
            return false;
        }

        $rowid = md5($item['id'] . serialize($item['options'] ?? []));
        $item['rowid'] = $rowid;
        $item['qty']   = (int) $item['qty'];
        $item['price'] = (float) $item['price'];
        $item['subtotal'] = $item['qty'] * $item['price'];

        $cart = $this->_getCart();

        if (isset($cart[$rowid])) {
            $cart[$rowid]['qty'] = ($cart[$rowid]['qty'] ?? 0) + $item['qty'];
            $cart[$rowid]['subtotal'] = $cart[$rowid]['qty'] * ($cart[$rowid]['price'] ?? $item['price']);
        } else {
            $cart[$rowid] = $item;
        }

        $this->_saveCart($cart);
        return $rowid;
    }

    // ─── Actualizar ítem ──────────────────────────────────────────────────────
    public function update(array $item): bool
    {
        if (empty($item['rowid'])) {
            return false;
        }

        $cart = $this->_getCart();

        if (! isset($cart[$item['rowid']])) {
            return false;
        }

        if (isset($item['qty'])) {
            $qty = (int) $item['qty'];
            if ($qty <= 0) {
                unset($cart[$item['rowid']]);
            } else {
                $cart[$item['rowid']]['qty']      = $qty;
                $cart[$item['rowid']]['subtotal'] = $qty * $cart[$item['rowid']]['price'];
            }
        }

        // Permite actualizar campos extra (como 'status')
        foreach (['status', 'name', 'price'] as $field) {
            if (isset($item[$field])) {
                $cart[$item['rowid']][$field] = $item[$field];
            }
        }

        $this->_saveCart($cart);
        return true;
    }

    // ─── Contenido del carrito ────────────────────────────────────────────────
    public function contents(): array
    {
        return $this->_getCart();
    }

    // ─── Total de ítems (cantidad total) ─────────────────────────────────────
    public function totalItems(): int
    {
        return array_sum(array_column($this->_getCart(), 'qty'));
    }

    // ─── Total monetario ─────────────────────────────────────────────────────
    public function total(): float
    {
        $total = 0;
        foreach ($this->_getCart() as $item) {
            $total += ($item['price'] ?? 0) * ($item['qty'] ?? 0);
        }
        return $total;
    }

    // ─── Vaciar carrito ───────────────────────────────────────────────────────
    public function destroy(): void
    {
        session()->remove($this->sessionKey);
    }

    // ─── Privados ─────────────────────────────────────────────────────────────
    protected function _getCart(): array
    {
        return session()->get($this->sessionKey) ?? [];
    }

    protected function _saveCart(array $cart): void
    {
        session()->set($this->sessionKey, $cart);
    }
}
