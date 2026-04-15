<div class="row">
    <div class="col-12">
        <h1>Resumen General</h1>
        <nav class="breadcrumb-container d-none d-sm-block d-lg-inline-block" aria-label="breadcrumb">
            <ol class="breadcrumb pt-0">
                <li class="breadcrumb-item"><a href="#">Dashboard</a></li>
                <li class="breadcrumb-item active" aria-current="page">Inicio</li>
            </ol>
        </nav>
        <div class="separator mb-5"></div>
    </div>
</div>

<div class="row">
    
    <div class="col-12 col-sm-6 col-md-3 mb-4">
        <div class="card h-100">
            <div class="card-body text-center">
                <i class="iconsminds-box-close text-info" style="font-size: 40px; line-height: 1;"></i>
                <p class="card-text font-weight-semibold mb-0 mt-3">Total pedidos</p>
                <p class="lead text-center text-info mb-0"><?= $statistic['pedidos']->pedidos ?></p>
            </div>
        </div>
    </div>

    <div class="col-12 col-sm-6 col-md-3 mb-4">
        <div class="card h-100">
            <div class="card-body text-center">
                <i class="iconsminds-check text-success" style="font-size: 40px; line-height: 1;"></i>
                <p class="card-text font-weight-semibold mb-0 mt-3">Confirmados</p>
                <p class="lead text-center text-success mb-0"><?= $statistic['confirmados']->confirmados ?></p>
            </div>
        </div>
    </div>

    <div class="col-12 col-sm-6 col-md-3 mb-4">
        <div class="card h-100">
            <div class="card-body text-center">
                <i class="iconsminds-yes text-success" style="font-size: 40px; line-height: 1;"></i>
                <p class="card-text font-weight-semibold mb-0 mt-3">Entregados</p>
                <p class="lead text-center text-success mb-0"><?= $statistic['entregados']->entregados ?></p>
            </div>
        </div>
    </div>

    <div class="col-12 col-sm-6 col-md-3 mb-4">
        <div class="card h-100">
            <div class="card-body text-center">
                <i class="iconsminds-scooter text-warning" style="font-size: 40px; line-height: 1;"></i>
                <p class="card-text font-weight-semibold mb-0 mt-3">En ruta</p>
                <p class="lead text-center text-warning mb-0"><?= $statistic['ruta']->ruta ?></p>
            </div>
        </div>
    </div>

    <?php 
        $pendientes = $statistic['confirmados']->confirmados - ($statistic['entregados']->entregados + $statistic['ruta']->ruta); 
    ?>
    <div class="col-12 col-sm-6 col-md-3 mb-4">
        <div class="card h-100">
            <div class="card-body text-center">
                <i class="iconsminds-bell text-danger" style="font-size: 40px; line-height: 1;"></i>
                <p class="card-text font-weight-semibold mb-0 mt-3">Pendientes</p>
                <p class="lead text-center text-danger mb-0"><?= $pendientes ?></p>
            </div>
        </div>
    </div>

    <div class="col-12 col-sm-6 col-md-3 mb-4">
        <div class="card h-100">
            <div class="card-body text-center">
                <i class="iconsminds-shop text-primary" style="font-size: 40px; line-height: 1;"></i>
                <p class="card-text font-weight-semibold mb-0 mt-3">En Sucursal</p>
                <p class="lead text-center text-primary mb-0"><?= $statistic['marias']->marias ?></p>
            </div>
        </div>
    </div>

    <div class="col-12 col-sm-6 col-md-3 mb-4">
        <div class="card h-100">
            <div class="card-body text-center">
                <i class="iconsminds-map2 text-primary" style="font-size: 40px; line-height: 1;"></i>
                <p class="card-text font-weight-semibold mb-0 mt-3">A Domicilio</p>
                <p class="lead text-center text-primary mb-0"><?= $statistic['domicilio']->domicilio ?></p>
            </div>
        </div>
    </div>

</div>