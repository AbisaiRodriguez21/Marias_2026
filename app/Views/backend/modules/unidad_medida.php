<div class="row">
    <div class="col-12">
        <div class="mb-3">
            <h1 class="font-weight-bold">Unidades de Medida</h1>
            <div class="text-zero top-right-button-container">
                <button type="button" class="btn btn-primary btn-lg top-right-button mr-1" data-toggle="modal" data-target="#modalAddUnidadMedida">
                    <i class="simple-icon-plus"></i> AGREGAR UNIDAD MEDIDA
                </button>
            </div>
            <nav class="breadcrumb-container d-none d-sm-block d-lg-inline-block" aria-label="breadcrumb">
                <ol class="breadcrumb pt-0">
                    <li class="breadcrumb-item"><a href="<?= base_url('admin') ?>">Dashboard</a></li>
                    <li class="breadcrumb-item active" aria-current="page">Unidad de Medida</li>
                </ol>
            </nav>
        </div>
        <div class="separator mb-5"></div>
    </div>
</div>

<div class="row">
    <div class="col-12 mb-4 data-table-rows data-tables-hide-filter">
        <table class="data-table responsive table-hover" id="tbListUnidadMedida" width="100%">
            <thead class="thead-light">
                <tr>
                    <th class="all">Clave</th>
                    <th class="all">Nombre</th>
                    <th class="all">Activo</th>
                    <th class="all">Accion</th>
                </tr>
            </thead>
            <tbody></tbody>
        </table>
    </div>
</div>

<div class="modal fade" id="modalAddUnidadMedida" tabindex="-1" role="dialog" aria-labelledby="labelAdd" aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="labelAdd">Agregar Unidad de Medida</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <form id="formAddUnidadMedida">
                <div class="modal-body">
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Clave:</label>
                        <div class="col-sm-10">
                            <input type="text" name="clave" class="form-control" id="clave" placeholder="Eje: K">
                        </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Nombre:</label>
                        <div class="col-sm-10">
                            <input type="text" name="descripcion" class="form-control" id="descripcion" placeholder="Eje: Kilo">
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-success btn-block">Guardar</button>
                </div>
            </form>
        </div>
    </div>
</div>

<div class="modal fade" id="modalUpdateUnidadMedida" tabindex="-1" role="dialog" aria-labelledby="labelUpdate" aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="labelUpdate">Actualizar Unidad de Medida</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <form id="formUpdateUnidadMedida">
                <div class="modal-body">
                    <div class="form-group row">
                        <input type="hidden" name="id_umdUpdate" id="id_umdUpdate">
                        <label class="col-sm-2 col-form-label">Clave:</label>
                        <div class="col-sm-10">
                            <input type="text" name="claveUpdate" class="form-control" id="claveUpdate">
                        </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Nombre:</label>
                        <div class="col-sm-10">
                            <input type="text" name="descripcionUpdate" class="form-control" id="descripcionUpdate">
                        </div>
                    </div>
                    <div class="form-group row">
                        <div class="col-sm-10 offset-sm-2">
                            <section class="section-preview">
                                <div class="custom-control custom-radio custom-control-inline">
                                    <input type="radio" class="custom-control-input" id="activoUDMUpdate" name="inlineDefaultRadiosExample" value="1">
                                    <label class="custom-control-label" for="activoUDMUpdate">Activo</label>
                                </div>
                                <div class="custom-control custom-radio custom-control-inline">
                                    <input type="radio" class="custom-control-input" id="inactivoUDMUpdate" name="inlineDefaultRadiosExample" value="0">
                                    <label class="custom-control-label" for="inactivoUDMUpdate">Inactivo</label>
                                </div>
                            </section>
                        </div>
                        <input type="hidden" name="statusActivoUDMUpdate" id="statusActivoUDMUpdate">
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-success btn-block">Actualizar</button>
                </div>
            </form>
        </div>
    </div>
</div>