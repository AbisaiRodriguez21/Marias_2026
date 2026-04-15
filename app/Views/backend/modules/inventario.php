<div class="row">
    <div class="col-12">
        <div class="mb-3">
            <h1 class="font-weight-bold">Inventario (Materia Prima)</h1>
            <div class="text-zero top-right-button-container">
                <button type="button" class="btn btn-primary btn-lg top-right-button mr-1" data-toggle="modal" data-target="#modalAddInventario">
                    <i class="simple-icon-plus"></i> AGREGAR MATERIAL
                </button>
            </div>
            <nav class="breadcrumb-container d-none d-sm-block d-lg-inline-block" aria-label="breadcrumb">
                <ol class="breadcrumb pt-0">
                    <li class="breadcrumb-item"><a href="<?= base_url('admin') ?>">Dashboard</a></li>
                    <li class="breadcrumb-item active" aria-current="page">Inventario</li>
                </ol>
            </nav>
        </div>
        <div class="separator mb-5"></div>
    </div>
</div>

<div class="row">
    <div class="col-12 mb-4 data-table-rows data-tables-hide-filter">
        <table class="data-table responsive table-hover" id="tbListInventario" width="100%">
            <thead class="thead-light">
                <tr>
                    <th class="all">Material</th>
                    <th class="desktop">Unidad de Medida</th>
                    <th class="min-tablet">Cantidad Fisica</th>
                    <th class="desktop">Cantidad Logica</th>
                    <th class="none">Cantidad Maxima</th>
                    <th class="none">Cantidad Minima</th>
                    <th class="none">Detalles de preparacion</th>
                    <th class="none">Fecha Alta</th>
                    <th class="none">Fecha Actualizacion</th>
                    <th class="all">Activo</th>
                    <th class="all">Ingrediente</th>
                    <th class="all">Accion</th>
                </tr>
            </thead>
            <tbody></tbody>
        </table>
    </div>
</div>

<div class="modal fade" id="modalAddInventario" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="exampleModalLabel">Agregar Material</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <form id="formAddInventario">
                <div class="modal-body">
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Material:</label>
                        <div class="col-sm-10">
                            <input type="text" name="descripcion" class="form-control" id="descripcion" placeholder="Chocolate">
                        </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Unidad de Medida:</label>
                        <div class="col-12 col-sm-6 col-md-3">
                            <div class="form-group">
                                <select class="form-control" name="id_udm" id="id_udm">
                                    <option value="">--- SELECCIONES ---</option>
                                    <?php foreach ($unidadMedida as $value) { ?>
                                        <option value="<?= $value['id_udm'];?>">
                                            <?= $value['descripcion'];?>
                                        </option>
                                    <?php } ?>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Cantidad Fisica:</label>
                        <div class="col-sm-10">
                            <input type="text" name="cantidad_fisica" class="form-control" id="cantidad_fisica" placeholder="7">
                        </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Cantidad Maxima:</label>
                        <div class="col-sm-10">
                            <input type="text" name="maximo" class="form-control" id="maximo" placeholder="50">
                        </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Cantidad Minima:</label>
                        <div class="col-sm-10">
                            <input type="text" name="minimo" class="form-control" id="minimo" placeholder="50">
                        </div>
                    </div>
                    
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">¿Es ingrediente?</label>
                        <div class="col-sm-10">
                            <select name="ingrediente" id="ingrediente">
                                <option value="0">No</option>
                                <option value="1">Si</option>
                            </select>
                        </div>
                    </div>
                    
                     <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Detalle de preparacion:</label>
                        <div class="col-sm-10">
                            <input type="text" name="DetallePepara" class="form-control" id="DetallePepara" placeholder="fresa cubierta de chocolate blanco sin rabo y con un palillo grande">
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="submit" class="btn btn-success btn-block">Guardar</button>
                    </div>
                </div>
            </form>
        </div>
    </div>
</div>

<div class="modal fade" id="modalUpdateInventario" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="exampleModalLabel">Actualizar Material</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <form id="formUpdateInventario">
                <div class="modal-body">
                    <div class="form-group row">
                        <input type="hidden" name="id_itemUpdate" class="form-control" id="id_itemUpdate">
                        <label class="col-sm-2 col-form-label">Material:</label>
                        <div class="col-sm-10">
                            <input type="text" name="descripcionUpdate" class="form-control" id="descripcionUpdate" placeholder="Chocolate">
                        </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Unidad de Medida:</label>
                        <div class="col-sm-10">
                            <input type="text" name="udmUpdate" class="form-control" id="udmUpdate" placeholder="Kilo">
                        </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Cantidad Fisica:</label>
                        <div class="col-sm-10">
                            <input type="text" name="cantidad_fisicaUpdate" class="form-control" id="cantidad_fisicaUpdate" placeholder="7">
                        </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Cantidad Maxima:</label>
                        <div class="col-sm-10">
                            <input type="text" name="maximoUpdate" class="form-control" id="maximoUpdate" placeholder="50">
                        </div>
                    </div>
                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Cantidad Minima:</label>
                        <div class="col-sm-10">
                            <input type="text" name="minimoUpdate" class="form-control" id="minimoUpdate" placeholder="50">
                        </div>
                    </div>

                    <div class="form-group row">
                        <label class="col-sm-2 col-form-label">¿Es ingrediente?</label>
                        <div class="col-sm-10">
                            <select name="IngredienteUpdate" id="IngredienteUpdate">
                                <option value="0">No</option>
                                <option value="1">Si</option>
                            </select>
                        </div>
                    </div>
                    
                     <div class="form-group row">
                        <label class="col-sm-2 col-form-label">Detalle de preparacion:</label>
                        <div class="col-sm-10">
                            <input type="text" name="DetallePeparaUpdate" class="form-control" id="DetallePeparaUpdate" placeholder="fresa cubierta de chocolate blanco sin rabo y con un palillo grande">
                        </div>
                    </div>

                    <div class="form-group row">
                        <div class="col-sm-10">
                            <section class="section-preview">
                                <div class="custom-control custom-radio custom-control-inline">
                                    <input type="radio" class="custom-control-input" id="activoInventarioUpdate" name="inlineDefaultRadiosExample" value="1">
                                    <label class="custom-control-label" for="activoInventarioUpdate">Activo</label>
                                </div>

                                <div class="custom-control custom-radio custom-control-inline">
                                    <input type="radio" class="custom-control-input" id="inactivoInventarioUpdate" name="inlineDefaultRadiosExample" value="0">
                                    <label class="custom-control-label" for="inactivoInventarioUpdate">Inactivo</label>
                                </div>
                            </section>
                        </div>
                        <input type="hidden" name="id_statusUpdate" id="id_statusUpdate">
                        <input type="hidden" name="id_udmUpdate" class="form-control" id="id_udmUpdate" placeholder="Kilo">
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-success btn-block">Actualizar</button>
                </div>
            </form>
        </div>
    </div>
</div>

<div class="modal fade" id="modalIngredienteInventario" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="exampleModalLabel">Agregar Material</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <form id="formIngredienteInventario">
                <div class="modal-body">
                    <div class="form-group">
                        <label>Material:</label>
                        <select class="form-control" name="selectArticulos" id="selectArticulos">
                            <option value="">--- SELECCIONES ---</option>
                            <?php foreach ($inventario as $value) { ?>
                                <option value="<?= $value['id_item'];?>">
                                    <?= $value['descripcion'];?>
                                </option>
                            <?php }?>
                        </select>
                        <input type="hidden" id="id_prod" name="id_prod" value="" />
                        <label>Cantidad:</label>
                        <input id="cantidadElemento" type="number" name="cantidadElemento" value="" />
                        <button class="btn btn-danger push-5-r push-10" type="submit">
                            <span class="fa fa-save"></span>Agregar</button>
                    </div>
                </div>
            </form>
            <div class="table-responsive">
                <table class="table" id="tbDetalleProd">
                    <thead>
                        <tr>
                            <th>idProducto</th>
                            <th>idMaterial</th>
                            <th>Ingredientes</th>
                            <th>Cantidad</th>
                            <th class="center">Accion</th>
                        </tr>
                    </thead>
                </table>
            </div>
        </div>
    </div>
</div>