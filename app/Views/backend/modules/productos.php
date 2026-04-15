<style>
/* ── Modal Editar Producto: imágenes en miniatura sin desbordarse ── */
#imgUpdate img,
.img-previewUpdate img {
    max-height: 140px;
    width: 100%;
    object-fit: contain;
    border-radius: 4px;
    background: #f8f9fa;
}
/* Contenedor del preview al agregar producto */
.img-preview.preview-msg {
    min-height: 80px;
    border: 2px dashed #ccc;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
}
.img-preview.preview-msg::before {
    content: 'Haz clic para seleccionar imágenes';
    color: #aaa;
    font-size: .85rem;
}
</style>

<div class="row">
    <div class="col-12">
        <div class="mb-3">
            <h1 class="font-weight-bold">Catálogo de Productos</h1>
            <div class="text-zero top-right-button-container">
                <button class="btn btn-primary btn-lg top-right-button mr-1" id="btnModalAddProduct" data-toggle="modal" data-target="#modalAddNewProduct">
                    <span class="fas fa-box"></span>&nbsp;Nuevo Producto
                </button>
            </div>
            <nav class="breadcrumb-container d-none d-sm-block d-lg-inline-block" aria-label="breadcrumb">
                <ol class="breadcrumb pt-0">
                    <li class="breadcrumb-item"><a href="<?= base_url('admin') ?>">Dashboard</a></li>
                    <li class="breadcrumb-item active" aria-current="page">Productos</li>
                </ol>
            </nav>
        </div>
        <div class="separator mb-5"></div>
    </div>
</div>

<div class="row list disable-text-selection" data-check-all="checkAll">
    <?php if(!empty($products)): ?>
        <?php foreach($products as $p): 
            $imgs = explode(',', $p['imagenes']);
            $img = !empty($imgs[0]) ? $imgs[0] : 'nopreview.jpg';
        ?>
        <div class="col-xl-3 col-lg-4 col-md-6 col-sm-6 col-12 mb-4">
            <div class="card shadow-sm h-100">
                <div class="position-relative">
                    <a href="<?= base_url('admin/productos/detalle?id_producto='.$p['id_producto']) ?>">
                        <img class="card-img-top" src="<?= base_url('assets/img/modelos/'.$img) ?>" alt="<?= $p['nombre'] ?>" style="height:260px; object-fit:cover;">
                    </a>
                    
                    <?php if($p['publicar'] == 'si'): ?>
                        <span class="badge badge-pill badge-success position-absolute badge-top-left">PUBLICADO</span>
                    <?php else: ?>
                        <span class="badge badge-pill position-absolute badge-top-left" style="background-color: #00365a; color: white;">OCULTO</span>
                    <?php endif; ?>
                </div>
                
                <div class="card-body d-flex flex-column justify-content-between">
                    <div>
                        <a href="<?= base_url('admin/productos/detalle?id_producto='.$p['id_producto']) ?>">
                            <p class="list-item-heading mb-1 font-weight-bold" style="font-size: 1.25rem; line-height: 1.2;"><?= $p['nombre'] ?></p>
                            <p class="text-muted text-small mb-3" style="font-size: 0.95rem;"><?= $p['modelo'] ?></p>
                        </a>
                        <p class="text-muted mb-3" style="font-size: 1.05rem;">
                            Almacén: <?= $p['almacen'] ?> | <strong class="text-primary">$<?= number_format($p['precio'], 2) ?></strong>
                        </p>
                        
                        <input type="hidden" name="allImgDeleted" id="allImgDeleted" value="<?= $p['imagenes'];?>">
                        <input type="hidden" name="img" id="img" value="<?= $p['imagenes'];?>">
                        <input type="hidden" name="dni" id="dni" value="<?= $p['id_producto'];?>">
                        <input type="hidden" name="dniProduct" id="dniProduct" value="<?= $p['id_producto'];?>">
                    </div>
                    
                    <div class="d-flex justify-content-between border-top pt-3 mt-2">
                        
                        <button type="button" class="btn btn-outline-warning" style="border-radius: 50px; width: 42px; height: 42px; padding: 0; display: flex; align-items: center; justify-content: center;" title="Editar producto" onclick='modalProductUpdate(<?= json_encode($p); ?>, this)'>
                            <i class="simple-icon-pencil" style="font-size: 1.2rem;"></i>
                        </button>
                        
                        <button type="button" class="btn btn-outline-info btnEditMaterials" style="border-radius: 50px; width: 42px; height: 42px; padding: 0; display: flex; align-items: center; justify-content: center;" title="Editar materiales" data-product-id="<?= $p['id_producto'] ?>">
                            <i class="simple-icon-layers" style="font-size: 1.2rem;"></i>
                        </button>

                        <button type="button" class="btn btn-outline-danger btnDeleteProduct"
                                style="border-radius: 50px; width: 42px; height: 42px; padding: 0; display: flex; align-items: center; justify-content: center;"
                                title="Eliminar producto"
                                data-dni="<?= $p['id_producto'] ?>"
                                data-img="<?= $p['imagenes'] ?>">
                            <i class="simple-icon-trash" style="font-size: 1.2rem;"></i>
                        </button>

                        <a href="<?= base_url('admin/productos/detalle?id_producto='.$p['id_producto']) ?>" class="btn btn-outline-success" style="border-radius: 50px; width: 42px; height: 42px; padding: 0; display: flex; align-items: center; justify-content: center;" title="Inventario detallado">
                            <i class="simple-icon-check" style="font-size: 1.2rem;"></i>
                        </a>
                        
                    </div>
                </div>
            </div>
        </div>
        <?php endforeach; ?>
    <?php else: ?>
        <div class="col-12 text-center mt-5">
            <h2 class="text-muted">No hay productos registrados.</h2>
        </div>
    <?php endif; ?>
</div>


<div class="modal fade" id="modalAddNewProduct" tabindex="-1" role="dialog" aria-labelledby="modalTitleAdd" aria-hidden="true">
  <div class="modal-dialog" role="document">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="modalTitleAdd">Agregar <span class="badge badge-primary">NUEVO</span> producto</h5>
        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <div class="modal-body">
        <form id="formAddProduct">
            <div class="row img-preview preview-msg"></div>          
            <input type="file" name="imageModel[]" id="imageModel" multiple="multiple" hidden="true">              
            <hr>
            <div class="form-group row">
                <label class="col-sm-2">Nombre:</label>
                <div class="col-sm-10">
                    <input type="text" name="nameProduct" class="form-control" id="nameProduct" placeholder="Nombre">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2">Modelo:</label>
                <div class="col-sm-10">
                    <input type="text" name="modelProduct" class="form-control" id="modelProduct" placeholder="Modelo">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2">Precio:</label>
                <div class="col-sm-10">
                    <input type="number" name="priceProduct" class="form-control" id="priceProduct" placeholder="50.00">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2">Almacen:</label>
                <div class="col-sm-10">
                    <input type="number" name="almacenProduct" class="form-control" id="almacenProduct" placeholder="33">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2">Publicar:</label>
                <div class="col-sm-10">
                    <select class="form-control" name="publicateProduct" id="publicateProduct">
                        <option value="si">si</option>
                        <option value="no">no</option>
                    </select>
                </div>
            </div>     
            <div class="d-none"> <label class="col-sm-2">Descripcion:</label>
                <input type="number" name="descriptionProduct" class="form-control" id="descriptionProduct" value="1">
            </div>
            
            <div class="field_wrapper d-none">
                <div class="form-group">
                    <label>Material:</label>
                    <select class="form-control" name="articulos" id="selectArticulos">
                        <option value="">---    SELECCIONES  ---</option>
                        <?php if(isset($material)): ?>
                            <?php foreach ($material as $value): ?>
                                <option value="<?= $value['id_item'];?>"><?= $value['descripcion'];?></option>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </select>
                    <label>Cantidad:</label>
                    <input id="cantidadElemento" type="number" name="cantidades" value=""/>
                    <button id="btnAgregarAlgo"  class="add_button btn btn-sm btn-primary" name="mas">+</button>
                    <table id="tablaElementos" class="table">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Cantidad</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>
      </div>
      <div class="modal-footer">        
        <button type="submit" class="btn btn-primary btn-block" id="btnAddNewProduct">Agregar</button>
        </form>
      </div>
    </div>
  </div>
</div>

<div class="modal fade" id="modalEditProduct" tabindex="-1" role="dialog" aria-labelledby="modalTitleEdit" aria-hidden="true">
  <div class="modal-dialog" role="document">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="modalTitleEdit">Editar Producto</h5>
        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <div class="modal-body">
        <form id="formUpdateProducts">
            <input type="hidden" name="dniUpdate" id="dniUpdate">
            <div class="row img-previewUpdate" id="imgUpdate" style="height: auto;"></div>          
            <input type="file" name="imageModelUpdate[]" id="imageModelUpdate" multiple="multiple" hidden="true">        
            <hr>
            <div class="form-group row">
                <label class="col-sm-2">Nombre:</label>
                <div class="col-sm-10">
                    <input type="text" name="nameProductUpdate" class="form-control" id="nameProductUpdate" placeholder="Nombre">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2">Modelo:</label>
                <div class="col-sm-10">
                    <input type="text" name="modelProductUpdate" class="form-control" id="modelProductUpdate" placeholder="Modelo">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2">Precio:</label>
                <div class="col-sm-10">
                    <input type="number" name="priceProductUpdate" class="form-control" id="priceProductUpdate" placeholder="50.00">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2">Almacen:</label>
                <div class="col-sm-10">
                    <input type="number" name="almacenProductUpdate" class="form-control" id="almacenProductUpdate" placeholder="33">
                </div>
            </div>
            <div class="form-group row">
                <label class="col-sm-2">Publicar:</label>
                <div class="col-sm-10">
                    <select class="form-control" name="publicateProductUpdate" id="publicateProductUpdate">
                        <option value="si">si</option>
                        <option value="no">no</option>
                    </select>
                </div>
            </div>  
            <div class="d-none">
                <label class="col-sm-2">Descripcion:</label>
                <div class="col-sm-10">
                    <input type="number" name="descriptionProductUpdate" class="form-control" id="descriptionProductUpdate" value="1">
                </div>
            </div>
      </div>
      <div class="modal-footer">
        <button type="submit" class="btn btn-success btn-block" id="btnUpdateProduct">Actualizar</button>        
        </form>
      </div>
    </div>
  </div>
</div>

<div class="modal fade" id="modalProductMaterials" tabindex="-1" role="dialog" aria-labelledby="addProductMaterialsLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="addProductMaterialsLabel">Descripción del producto</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
            <div class="modal-body">
                <form id="formAddProductMaterials">
                    <input type="hidden" id="productId" value="-1" class="form-control" data-binding-field="id_producto" />
                    <div class="row">
                        <div class="col-xs-12 col-md-4">
                            <div>
                                <img id="tImage" src="" class="w-100">
                            </div>
                        </div>
                        <div class="col-xs-12 col-md-8">
                            <div class="form-group row">
                                <label for="tStrawberry" class="col-sm-4 col-form-label">Tipo fresas:</label>
                                <div class="col-sm-8">
                                    <select id="tStrawberry" class="form-control" data-binding-field="t_fresa">
                                        <option value="normal">Normal</option>
                                        <option value="chica">Chica</option>
                                        <option value="grande">Grande</option>
                                        <option value="acostada">Acostada</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nStrawberry" class="col-sm-4 col-form-label">No. fresas:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nStrawberry" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="no_fresas" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nStrawberryBrown" class="col-sm-4 col-form-label">No. fresas café:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nStrawberryBrown" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="no_fresas_cafe" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nStrawberryWhite" class="col-sm-4 col-form-label">No. fresas blancas:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nStrawberryWhite" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="no_fresas_blanca" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nRoses" class="col-sm-4 col-form-label">No. rosas:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nRoses" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="no_rosas" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nSpirals" class="col-sm-4 col-form-label">No. espirales:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nSpirals" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="espirales" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nDots" class="col-sm-4 col-form-label">No. puntos:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nDots" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="puntos" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nStripes" class="col-sm-4 col-form-label">No. rayas:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nStripes" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="rayas" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nFigures" class="col-sm-4 col-form-label">No. figuras:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nFigures" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="figuras" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nFlats" class="col-sm-4 col-form-label">No. lisas:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nFlats" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="lisa" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nChocolate" class="col-sm-4 col-form-label">No. chocolates:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nChocolate" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="s_chocolate" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nNakedStripes" class="col-sm-4 col-form-label">No. desnuda/rayada:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nNakedStripes" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="desnuda_rayada" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nChocolateRose" class="col-sm-4 col-form-label">No. rosas de chocolate:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nChocolateRose" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="rosa_de_chocolate" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nSmallStick" class="col-sm-4 col-form-label">No. palos chicos:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nSmallStick" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="palo_chico" />
                                </div>
                            </div>
                            <div class="form-group row">
                                <label for="nBigStick" class="col-sm-4 col-form-label">No. palos grandes:</label>
                                <div class="col-sm-8">
                                    <input type="text" id="nBigStick" class="form-control plg-numeric" maxlength="3" value="0" data-binding-field="palo_grande" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div>
                        <button type="submit" class="btn btn-success btn-block mt-3">Guardar</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>