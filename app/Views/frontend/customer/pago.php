<?php $cart = new \App\Libraries\Cart(); ?>
<?php
    $orden    = $resumen[0]['numeroOrden'] ?? '';
    $importe  = array_sum(array_column($resumen, 'subtotal'));
    $cosEnvio = array_sum(array_column($resumen, 'costoEnvio'));
    $total    = $importe + $cosEnvio;
?>

<div class="row" id="row-pago-mp">

    <div class="col-12">
        <div class="container">
            <br>
            <h2><strong>Confirmar pago</strong></h2>
            <h5>
                * Guarda tu número de orden, lo necesitas para dar seguimiento a tu pedido.<br>
                * Una vez confirmado el pago recibirás una notificación.
            </h5>
            <hr>
        </div>
    </div>

    <div class="col-12 col-sm-6">
        <div class="container">

            <p><span class="fas fa-tag fa-flip-horizontal"></span> Número de orden</p>
            <h3 style="color: darkred;"><?= $orden; ?></h3>
            <hr>

            <p><span class="far fa-money-bill-alt"></span> Subtotal de productos</p>
            <h3>$ <?= number_format($importe, 2); ?></h3>
            <hr>

            <p><span class="fas fa-shipping-fast"></span> Costo de envío</p>
            <h3>$ <?= number_format($cosEnvio, 2); ?></h3>
            <hr>

            <p><strong>Total a pagar</strong></p>
            <h2 style="color: #009ee3;">$ <?= number_format($total, 2); ?></h2>
            <hr>

            <?php foreach ($resumen as $item): ?>
                <p><span class="far fa-calendar-alt"></span> Fecha de entrega</p>
                <h3><?= $item['diaEntrega']; ?></h3>
                <hr>
                <p><span class="fas fa-star"></span> Producto</p>
                <h3><?= $item['modelo']; ?></h3>
                <hr>
            <?php endforeach; ?>

        </div>
    </div>

    <div class="col-12 col-sm-6 text-center" style="padding-top: 40px;">

        <div style="background-color: #009ee3; color: white; border-radius: 8px; padding: 12px 20px; display: inline-block; margin-bottom: 20px; font-size: 1.4rem; font-weight: bold; letter-spacing: 1px;">
            Mercado Pago
        </div>

        <p style="color: #555; margin-bottom: 20px;">
            Paga de forma segura con tarjeta de crédito, débito, transferencia o en efectivo.
        </p>

        <button class="btn btn-primary btn-lg btnPagarMP"
                id="btnPagarMP"
                data-orden="<?= $orden; ?>"
                style="background-color: #009ee3; border-color: #009ee3; font-size: 1.2rem; padding: 14px 40px;">
            <span class="fas fa-lock"></span>&nbsp; Pagar con Mercado Pago
        </button>

        <p style="margin-top: 15px; font-size: 0.85rem; color: #888;">
            Serás redirigido al sitio seguro de Mercado Pago
        </p>

    </div>

</div>

<!-- Botón oculto para JS legacy (paso 3 → pago) -->
<input type="hidden" id="numeroOrdenPagar" value="<?= $orden; ?>">

<div class="loading">
    <div class="innerLoading">
        <img src="<?= base_url() ?>assets/img/various/loading.gif">
        <h4>Redirigiendo a Mercado Pago ...</h4>
    </div>
</div>
