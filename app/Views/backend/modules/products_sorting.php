<style>
    .product-sortable {
        cursor: grab;
        transition: transform 0.2s ease;
    }
    .product-sortable:active {
        cursor: grabbing;
        transform: scale(0.98);
    }
    /* El placeholder respeta el tamaño de las tarjetas en la cuadrícula de Bootstrap */
    .ui-state-highlight {
        border: 2px dashed #922c88; /* Color primario */
        background: #fbfbfb;
        border-radius: 0.75rem;
        min-height: 280px; 
        margin-bottom: 1.5rem; /* Equivalente a mb-4 para que no desajuste la fila */
    }
</style>

<div class="row">
    <div class="col-12">
        <div class="mb-3">
            <h1 class="font-weight-bold">Ordenamiento de Productos</h1>
            <div class="text-zero top-right-button-container">
                <button type="button" class="btn btn-primary btn-lg top-right-button mr-1" id="btnSaveSorting">
                    <i class="simple-icon-check"></i> GUARDAR ORDEN
                </button>
            </div>
            <nav class="breadcrumb-container d-none d-sm-block d-lg-inline-block" aria-label="breadcrumb">
                <ol class="breadcrumb pt-0">
                    <li class="breadcrumb-item"><a href="<?= base_url('admin') ?>">Dashboard</a></li>
                    <li class="breadcrumb-item active" aria-current="page">Ordenamiento</li>
                </ol>
            </nav>
        </div>
        <div class="separator mb-5"></div>
    </div>
</div>

<div class="row content-products disable-text-selection">
    <?php foreach ($products as $product) { ?>
        <div class="col-xl-3 col-lg-4 col-12 col-sm-6 mb-4 product-sortable" data-product-id="<?= $product["id_producto"] ?>">
            <div class="card h-100">
                <div class="position-relative">
                    <img class="card-img-top" src="<?= base_url('assets/img/modelos/') . $product["imagen"]; ?>" alt="<?= $product["modelo"] ?>" style="object-fit: cover; height: 220px; width: 100%;">
                    <span class="badge badge-pill badge-theme-1 position-absolute badge-top-left"><i class="simple-icon-cursor-move"></i> MOVER</span>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-12">
                            <p class="list-item-heading mb-2 pt-1 font-weight-bold text-truncate" title="<?= $product["modelo"] ?>">
                                <?= $product["modelo"] ?>
                            </p>
                            <footer>
                                <p class="text-muted text-small mb-0 font-weight-light text-truncate" title="<?= $product["nombre"] ?>">
                                    <?= $product["nombre"] ?>
                                </p>
                            </footer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    <?php } ?>
</div>
