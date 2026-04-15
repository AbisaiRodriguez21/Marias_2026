<?php $cart = new \App\Libraries\Cart(); ?>
<label id="lbnumeroOrden" hidden>
  <?= service('request')->getUri()->getSegment(3);?>
</label>
<div class="row" id="row-resumen-compra">
  <?php 	if (count($resumen)>0) {		foreach ($resumen as $item) {	?>
  <div class="col-12 col-sm-6 col-md-4 boxSumary">
    <div class="row paymentSumary">
      <div class="col-5">
        <h3>
          <?= $item['modelo'];?>
        </h3>
        <div class="text">
          <p>Costo
            <label>$
              <?= $item['precio'];?>
            </label>
          </p>
          <p>Envio
            <label>$
              <?= $item['costoEnvio']?>
            </label>
          </p>
          <p><span class="badge badge-info">x
            <?= $item['cantidad'];?>
            unidades</span></p>
        </div>
      </div>
      <div class="col-7"> <img src="<?= base_url().'assets/img/modelos/'.$item['imagen']?>"> </div>
    </div>
  </div>
  <?php		}	}else{	?>
  <div class="alert alert-info">No hay productos en el carrito</div>
  <?php	}	 ?>
</div>
<div class="row" id="row-cost-products">
  <div class="col-12 col-sm-8">
    <div class="row">
      <div class="col-6">
        <p>Suma de productos</p>
        <p>Gatos de envio</p>
        <p></p>
        <hr id="raya">
        <p>Total</p>
      </div>
      <div class="col-6">
        <h3>$
          <label>
            <?php $costo = array_sum(array_column($resumen, 'subtotal'));echo number_format($costo, 2);?>
          </label>
        </h3>
        <h3>$
          <label>
            <?php $costEnvio = array_sum(array_column($resumen, 'costoEnvio')); echo number_format($costEnvio, 2);?>
          </label>
        </h3>
        <hr>
        <h3>$
          <label>
            <?= number_format($costo+$costEnvio, 2);?>
          </label>
        </h3>
      </div>
    </div>
  </div>
</div>
<!-- buttton flotante pagar -->
<div class="col-md-6 col-12 cartContent2">
  <div class="cartContentInner">
    <label>Cotinuar Proceso</label>
    <a class="btn btn-success" id="btnOrdenar" href="<?= base_url();?>customer/pago/<?= service('request')->getUri()->getSegment(3);?>">Ordenar&nbsp;<span class="fa fa-angle-right" style="color: white;"></span></a> </div>
</div>
