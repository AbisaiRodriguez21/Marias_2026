<?php
// Extraer el producto ANTES de cualquier otro foreach para no perder $value
$producto = !empty($pdetalle) ? $pdetalle[0] : [];
$id_producto_actual = $producto['id_producto'] ?? '';
?>

<div class="card">
<div class="card-header d-flex justify-content-between align-items-center">
    <strong>Detalle del Producto</strong>
    <div>
        <a class="btn btn-sm btn-info mr-1 d-print-none"
           href="<?= base_url('admin/productos/detalle?id_producto=' . $id_producto_actual) ?>">
            <i class="fa fa-retweet"></i> Actualizar
        </a>
        <a class="btn btn-sm btn-secondary mr-1 d-print-none" href="#"
           onclick="javascript:window.print(); return false;">
            <i class="fa fa-print"></i> Imprimir
        </a>
        <a class="btn btn-sm btn-info mr-1 d-print-none" href="<?= base_url('admin/productos') ?>">
            <i class="fa fa-undo-alt"></i> Regresar
        </a>
    </div>
</div>

<div class="card-body">
    <!-- Input oculto que admin.js y módulos leen para saber el producto activo -->
    <input type="hidden" id="id_prod" name="id_prod" value="<?= esc($id_producto_actual) ?>"/>

    <div class="row mb-4">
        <!-- Imagen -->
        <div class="col-sm-4">
            <img class="d-block w-100 rounded"
                 src="<?= base_url('assets/img/modelos/' . ($producto['imagenes'] ?? 'nopreview.jpg')) ?>"
                 alt="<?= esc($producto['nombre'] ?? '') ?>">
        </div>

        <!-- Detalles -->
        <div class="col-sm-4">
            <h3 class="mb-3">Detalles:</h3>
            <p><strong><?= esc($producto['nombre']  ?? '') ?></strong></p>
            <p><?= esc($producto['modelo']   ?? '') ?></p>
            <p><?= esc($producto['precio']   ?? '') ?></p>
            <p><?= esc($producto['almacen']  ?? '') ?></p>
            <p><?= esc($producto['publicar'] ?? '') ?></p>
        </div>

        <!-- Formulario agregar ingrediente -->
        <div class="col-sm-4">
            <form id="formAddIngredienteProd">
                <div class="form-group">
                    <label>Material:</label>
                    <select class="form-control" name="selectArticulos" id="selectArticulos">
                        <option value="">--- SELECCIONE ---</option>
                        <?php foreach ($material as $mat): ?>
                            <option value="<?= $mat['id_item'] ?>"><?= esc($mat['descripcion']) ?></option>
                        <?php endforeach; ?>
                    </select>

                    <!-- id_producto viene de $id_producto_actual, NO de $value del foreach de material -->
                    <input type="hidden" id="id_prod_form" name="id_prod" value="<?= esc($id_producto_actual) ?>"/>

                    <label class="mt-2">Cantidad:</label>
                    <input id="cantidadElemento" type="number" name="cantidadElemento"
                           class="form-control" value="">

                    <button class="btn btn-danger btn-block mt-2" type="submit">
                        <span class="fa fa-save"></span> Guardar
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- Tabla de ingredientes -->
    <div class="table-responsive">
        <table class="table" id="tbDetalleProd">
            <thead>
                <tr>
                    <th>idProducto</th>
                    <th>idMaterial</th>
                    <th>Ingredientes</th>
                    <th>Cantidad</th>
                    <th class="text-center">Acción</th>
                </tr>
            </thead>
        </table>
    </div>
</div>
</div>

<!-- Modal: Confirmar eliminar ingrediente -->
<div class="modal fade" id="confirmDropDetalleProd" tabindex="-1" role="dialog"
     aria-labelledby="confirmDropLabel" aria-hidden="true">
    <form id="formDropDetalleProducto">
        <div class="modal-dialog modal-sm" role="document">
            <div class="modal-content">
                <div class="modal-body">
                    <input type="hidden" name="idProdDrop" id="idProdDrop">
                    <input type="hidden" name="idItemDrop" id="idItemDrop">
                    <p>¿Seguro de eliminar el ingrediente <strong id="nameIngredienteDrop"></strong>?</p>
                </div>
                <div class="modal-footer">
                    <div class="row w-100">
                        <div class="col-6">
                            <button type="button" class="btn btn-success btn-block"
                                    data-dismiss="modal">
                                <i class="fas fa-ban"></i> No
                            </button>
                        </div>
                        <div class="col-6">
                            <button type="button" class="btn btn-danger btn-block"
                                    id="btnDetallePrdoDrop">
                                <i class="fas fa-trash-alt"></i> Sí
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </form>
</div>
