<div class="row">
    <div class="col-12">
        <div class="mb-3">
            <h1 class="font-weight-bold">Pagos</h1>
            <nav class="breadcrumb-container d-none d-sm-block d-lg-inline-block" aria-label="breadcrumb">
                <ol class="breadcrumb pt-0">
                    <li class="breadcrumb-item"><a href="<?= base_url('admin') ?>">Dashboard</a></li>
                    <li class="breadcrumb-item active" aria-current="page">Pagos</li>
                </ol>
            </nav>
        </div>
        <div class="separator mb-5"></div>
    </div>
</div>

<div class="row mb-4">
    <div class="col-12">
        <div class="card">
            <div class="card-body">
                <div class="row">
                    <div class="col-12 col-md-4">
                        <div class="form-group mb-1">
                            <label>Fecha Inicial:</label>
                            <div class="input-group">
                                <input type="text" class="form-control datepicker" id="date1">
                                <div class="input-group-append">
                                    <span class="input-group-text"><i class="simple-icon-calendar"></i></span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-12 col-md-4">
                        <div class="form-group mb-1">
                            <label>Fecha Final:</label>
                            <div class="input-group">
                                <input type="text" class="form-control datepicker" id="date2">
                                <div class="input-group-append">
                                    <span class="input-group-text"><i class="simple-icon-calendar"></i></span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-12 col-md-4">
                        <div class="form-group mb-1">
                            <label for="cbPaymentStatus">Estatus:</label>
                            <select class="form-control" id="cbPaymentStatus">
                                <option value="P" selected="selected">Pendientes</option>
                                <option value="E">Pagados</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="row mb-4">
    <div class="col-12">
        <div class="card">
            <div class="card-body">
                <h5 class="card-title">Listado de Pagos</h5>
                <div class="table-responsive">
                    <table class="table table-hover" id="tbPagos" width="100%">
                        <thead>
                            <tr>
                                <th class="text-center">Fecha entrega</th>
                                <th class="text-center">N°. Orden</th>
                                <th>Cliente</th>
                                <th class="text-center">Subtotal</th>
                                <th class="text-center">Tipo Pago</th>
                                <th class="text-center">Accion</th>
                                <th class="text-center">Estatus</th>
                                <th>Nota</th>
                                <th class="text-center">Baucher</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- ============================================================
     MODAL: Confirmar / actualizar pago
     ============================================================ -->
<div class="modal fade" id="modalPayment" tabindex="-1" role="dialog"
     aria-labelledby="modalPaymentLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">

            <div class="modal-header">
                <h5 class="modal-title" id="modalPaymentLabel">Actualizar Pago</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Cerrar">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>

            <div class="modal-body">
                <input type="hidden" id="dniUpdate">

                <div class="row">
                    <!-- Baucher -->
                    <div class="col-md-6 text-center">
                        <p class="font-weight-bold">Comprobante de pago:</p>
                        <img id="baucherConfirmPayment" src="" alt="Baucher"
                             class="img-fluid rounded" style="max-height:300px;">
                    </div>

                    <!-- Acción de pago -->
                    <div class="col-md-6 d-flex flex-column justify-content-center">
                        <div class="custom-control custom-switch mb-3">
                            <input type="checkbox" class="custom-control-input" id="checkPay">
                            <label class="custom-control-label" for="checkPay">
                                Marcar como Pagado
                            </label>
                        </div>
                        <p class="text-muted small">
                            Al activar el interruptor se actualiza el estatus del pago
                            y se descuenta el inventario correspondiente.
                        </p>
                    </div>
                </div>
            </div>

            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-dismiss="modal">
                    Cerrar
                </button>
            </div>

        </div>
    </div>
</div>

<!-- ============================================================
     LIGHTBOX: Ver imagen del baucher a pantalla completa
     ============================================================ -->
<div id="imgBaucher"
     style="display:none; position:fixed; top:0; left:0; width:100%; height:100%;
            background:rgba(0,0,0,.85); z-index:9999; text-align:center; padding-top:40px;">
    <img id="baucherContent" src="" alt="Baucher"
         style="max-height:85vh; max-width:90vw; border-radius:8px;">
    <br>
    <button id="closeModalImg" class="btn btn-light mt-3">
        <i class="fas fa-times"></i> Cerrar
    </button>
</div>
