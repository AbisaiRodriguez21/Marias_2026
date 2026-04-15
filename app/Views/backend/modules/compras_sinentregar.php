<div class="row">
    <div class="col-12">
        <div class="mb-3">
            <h1 class="font-weight-bold">Pedidos - Sin Entregar</h1>
            <nav class="breadcrumb-container d-none d-sm-block d-lg-inline-block" aria-label="breadcrumb">
                <ol class="breadcrumb pt-0">
                    <li class="breadcrumb-item"><a href="<?= base_url('admin') ?>">Dashboard</a></li>
                    <li class="breadcrumb-item active" aria-current="page">Compras</li>
                </ol>
            </nav>
        </div>
        <div class="separator mb-5"></div>
    </div>
</div>

<div class="row">
    <div class="col-12">
        <div class="card">
            <div class="card-body">
                
<ul class="nav nav-tabs">
  <li class="nav-item">
    <a class="nav-link active" href="<?= base_url('admin/compras_sinentregar') ?>">Pagado sin entregar</a>
  </li>
  <li class="nav-item">
    <a class="nav-link" href="<?= base_url('admin/compras/ruta') ?>">En ruta</a>
  </li>
  <li class="nav-item">
    <a class="nav-link" href="<?= base_url('admin/compras') ?>">Pagados</a>
  </li>
  <li class="nav-item">
    <a class="nav-link" href="<?= base_url('admin/compras/sin-pagar') ?>">Sin pagar</a>
  </li>
</ul>

<div class="tab-content mt-4" id="myTab1Content">
    <?php
        $hoy       = date("Y-m-d");
        $hace30dias = date("Y-m-d", strtotime("-30 days"));
    ?>

    <div class="row">
        <div class="col-sm-6">
            <div class="form-group">
                <label for="">Fecha Inicial:</label>
                <div class="input-group">
                    <input type="text" class="form-control" id="minDate1SinEntregar" value="<?= $hace30dias;?>">
                    <div class="input-group-append">
                        <span class="input-group-text"><i class="simple-icon-calendar"></i></span>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-sm-6">
            <div class="form-group">
                <label>Fecha Final:</label>
                <div class="input-group">
                    <input type="text" class="form-control" id="minDate2SinEntregar" value="<?= $hoy;?>">
                    <div class="input-group-append">
                        <span class="input-group-text"><i class="simple-icon-calendar"></i></span>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <hr>
                    
                    <div class="table-responsive">
                        <table class="table table-hover nowrap" id="tbListComprasSinEntregar" width="100%">
                            <thead class="thead-light">
                                <tr>
                                    <th>F-Entrega </th>
                                    <th>H-Entrega</th>
                                    <th>N°. Orden</th>
                                    <th>Cliente</th>
                                    <th>Tip. Entrega</th>
                                    <th>Pagado</th>
                                    <th>Váucher</th>
                                    <th>Estatus</th>
                                    <th>Tel</th>
                                    <th>Cant.</th>
                                    <th>Modelo</th>
                                    <th>Nota</th>
                                    <th>Direcc.</th>
                                    <th>Car. Domic</th>
                                    <th>Preparado</th>
                                    <th>Acción</th>
                                </tr>
                            </thead>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    </div>
</div>

<div class="modal fade" id="modalEditDataClientSinEntregar" tabindex="-1" role="dialog" aria-labelledby="EditDataClient" aria-hidden="true">
    <div class="modal-dialog" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="exampleModalLabel">Datos del cliente</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close"> <span aria-hidden="true">&times;</span> </button>
            </div>
            <form id="formUpdateClientSinEntregar">
                <div class="modal-body">
                    <div class="form-group row">
                        <label class="col-sm-3">Modelo:</label>
                        <div class="col-sm-9">
                            <select class="form-control" name="selectModel" id="selectModelSinEntregar"> </select>
                        </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-3">N° Orden:</label>
                        <div class="col-sm-9">
                            <input type="text" name="inputOrder" class="form-control" id="inputOrderSinEntregar" readonly> </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-3">Nombre:</label>
                        <div class="col-sm-9">
                            <input type="text" name="inputName" class="form-control" id="inputNameSinEntregar"> </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-3">Telefono:</label>
                        <div class="col-sm-9">
                            <input type="phone" name="inputPhone" class="form-control" id="inputPhoneSinEntregar"> </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-3">Día enrtega:</label>
                        <div class="col-sm-9">
                            <input type="text" name="inputDayEntrega" class="form-control inputDayEntrega" id="inputDayEntregaSinEntregar"> </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-3">Hora Entrega:</label>
                        <div class="col-sm-9">
                            <input type="text" name="inputHourEntrega" class="form-control" id="inputHourEntregaSinEntregar"> </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-3">Nota:</label>
                        <div class="col-sm-9">
                            <textarea name="areaNota" class="form-control" id="areaNotaSinEntregar" rows="5"></textarea>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-primary btnUpdateDataClient">Actualizar</button>
                </div>
            </form>
        </div>
    </div>
</div>

<div class="modal fade" id="modalConfirmDropSinEntregar" tabindex="-1" role="dialog" aria-labelledby="ConfirmDeleteClient" aria-hidden="true">
    <div class="modal-dialog modal-sm" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="exampleModalLabel">Datos del cliente</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close"> <span aria-hidden="true">&times;</span> </button>
            </div>
            <div class="modal-body">
                <p>Esta usted seguro de eliminar los datos del cliente con nombre: <strong id="nameClientDeleteSinEntregar">test</strong></p>
            </div>
            <div class="modal-footer footerConfirmDrop">
                <input type="hidden" name="ordenDelete" id="ordenDelete">
                <div class="col-6 p-1">
                    <button type="button" class="btn btn-warning btn-block" data-dismiss="modal">Cancelar</button>
                </div>
                <div class="col-6 p-1">
                    <button type="button" class="btn btn-danger btn-block" id="btnDeleteClientSinEntregar">Borrar</button>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="modal fade" id="modalConfirmDupicaSinEntregar" tabindex="-1" role="dialog" aria-labelledby="ConfirmDuplic" aria-hidden="true">
    <div class="modal-dialog" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="exampleModalLabel">Datos del No. Orden</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close"> <span aria-hidden="true">&times;</span> </button>
            </div>
            <form id="formDuplicaSinEntregar">
                <div class="modal-body">
                    <div class="form-group row">
                        <label class="col-sm-3">N° Orden:</label>
                        <div class="col-sm-9">
                            <input type="text" name="numeroOrdenDuplicaSinEntregar" class="form-control" id="numeroOrdenDuplicaSinEntregar" readonly> </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-3">Día enrtega:</label>
                        <div class="col-sm-9">
                            <input type="text" name="diaEntregaDuplicaSinEntregar" class="form-control inputDayEntrega" id="diaEntregaDuplicaSinEntregar"> </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-3">Hora Entrega:</label>
                        <div class="col-sm-9">
                            <input type="text" name="horaEntregaDuplicaSinEntregar" class="form-control" id="horaEntregaDuplicaSinEntregar"> </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-primary btnDuplicaData">Actualizar</button>
                </div>
            </form>
        </div>
    </div>
</div>

<div class="imgBaucher" id="imgBaucherSinEntregar" style="display:none; position: fixed; z-index: 9999; left: 0; top: 0; width: 100%; height: 100%; overflow: auto; background-color: rgba(0,0,0,0.9);">
    <span class="closeModalImg" id="closeModalImgSinEntregar" style="position: absolute; top: 15px; right: 35px; color: #f1f1f1; font-size: 40px; font-weight: bold; cursor: pointer;">&times;</span>
    <img class="baucherContent" id="baucherContentSinEntregar" style="margin: auto; display: block; width: 80%; max-width: 700px; margin-top: 50px;">
    <div id="captionBaucherSinEntregar" style="margin: auto; display: block; width: 80%; max-width: 700px; text-align: center; color: #ccc; padding: 10px 0; height: 150px;">Baucher</div>
</div>

<div class="modal fade" id="modalPaymentSinEntregar" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="exampleModalLabel">Pagos</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close"> <span aria-hidden="true">&times;</span> </button>
            </div>
            <div class="modal-body">
                <div class="row">
                    <div class="col-12 col-sm-6">
                        <div class="picture"> <img src="" width="100%" id="baucherConfirmPaymentSinEntregar"> </div>
                    </div>
                    <div class="col-12 col-sm-6">
                        <form>
                            <input type="hidden" name="" id="dniUpdateSinEntregar">
                            <div class="form-group">
                                <div id="modalPaymentInfoSinEntregar"> </div>
                            </div>
                            <div class="form-group">
                                <label style="display: inline-block; margin-right: 15px;">Pagar</label>
                                <div class="custom-switch custom-switch-primary mb-2 d-inline-block">
                                    <input class="custom-switch-input" id="checkPaySinEntregar" type="checkbox" data-id="">
                                    <label class="custom-switch-btn" for="checkPaySinEntregar"></label>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>