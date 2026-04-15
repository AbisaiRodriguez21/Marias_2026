<div class="menu">
    <div class="main-menu">
        <div class="scroll">
            <ul class="list-unstyled">
                <li class="active">
                    <a href="#dashboard">
                        <i class="simple-icon-speedometer"></i>
                        <span>Dashboard</span>
                    </a>
                </li>
                <li>
                    <a href="#productos">
                        <i class="simple-icon-social-dropbox"></i>
                        <span>Productos</span>
                    </a>
                </li>
                <li>
                    <a href="#usuarios">
                        <i class="simple-icon-people"></i>
                        <span>Usuarios</span>
                    </a>
                </li>
                <li>
                    <a href="#compras">
                        <i class="simple-icon-basket-loaded"></i>
                        <span>Compras</span>
                    </a>
                </li>
                <li>
                    <a href="#cocina">
                        <i class="iconsminds-chef-hat"></i>
                        <span>Cocina</span>
                    </a>
                </li>
                <li>
                    <a href="#entregas">
                        <i class="iconsminds-scooter"></i>
                        <span>Entregas</span>
                    </a>
                </li>
                <li>
                    <a href="#ventas">
                        <i class="simple-icon-chart"></i>
                        <span>Ventas</span>
                    </a>
                </li>
            </ul>
        </div>
    </div>

    <div class="sub-menu">
        <div class="scroll">
            <ul class="list-unstyled" data-link="dashboard">
                <li class="active">
                    <a href="<?= base_url('admin') ?>">
                        <i class="simple-icon-pie-chart"></i> <span class="d-inline-block">Resumen General</span>
                    </a>
                </li>
            </ul>

            <ul class="list-unstyled" data-link="productos">
                <li>
                    <a href="<?= base_url('admin/productos') ?>">
                        <i class="simple-icon-plus"></i> <span class="d-inline-block">Agregar Productos</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/unidad_medida') ?>">
                        <i class="simple-icon-layers"></i> <span class="d-inline-block">Unidad de Medida</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/inventario') ?>">
                        <i class="simple-icon-drawer"></i> <span class="d-inline-block">Inventario</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/incidencia') ?>">
                        <i class="simple-icon-exclamation"></i> <span class="d-inline-block">Incidencias</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/productssorting') ?>">
                        <i class="simple-icon-list"></i> <span class="d-inline-block">Ordenamiento</span>
                    </a>
                </li>
            </ul>

            <ul class="list-unstyled" data-link="usuarios">
                <li>
                    <a href="<?= base_url('admin/users') ?>">
                        <i class="simple-icon-user-following"></i> <span class="d-inline-block">Lista de Usuarios</span>
                    </a>
                </li>
            </ul>

            <ul class="list-unstyled" data-link="compras">
                <li>
                    <a href="<?= base_url('admin/compras_sinentregar') ?>">
                        <i class="simple-icon-bag"></i> <span class="d-inline-block">Pedidos</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/pagos') ?>">
                        <i class="simple-icon-wallet"></i> <span class="d-inline-block">Pagos</span>
                    </a>
                </li>
                <li>
                    <a href="#">
                        <i class="simple-icon-puzzle"></i> <span class="d-inline-block">Abonos</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/incompleto') ?>">
                        <i class="simple-icon-question"></i> <span class="d-inline-block">Pedidos Incompletos</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/expirar') ?>">
                        <i class="simple-icon-hourglass"></i> <span class="d-inline-block">Pedidos por Expirar</span>
                    </a>
                </li>
            </ul>

            <ul class="list-unstyled" data-link="cocina">
                <li class="mb-3 pl-3 pb-2 border-bottom">
                    <span class="text-muted text-small text-uppercase">Materiales</span>
                </li>
                <li>
                    <a href="<?= base_url('admin/materialfull') ?>">
                        <i class="simple-icon-notebook"></i> <span class="d-inline-block">Mat. para Pedidos</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/materialpagado') ?>">
                        <i class="simple-icon-check"></i> <span class="d-inline-block">Mat. Pedidos Pagados</span>
                    </a>
                </li>
                <li class="mt-4 mb-3 pl-3 pb-2 border-bottom">
                    <span class="text-muted text-small text-uppercase">Horarios</span>
                </li>
                <li>
                    <a href="<?= base_url('admin/materialpagado_h1') ?>">
                        <i class="simple-icon-clock"></i> <span class="d-inline-block">Horario 1</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/materialpagado_h2') ?>">
                        <i class="simple-icon-clock"></i> <span class="d-inline-block">Horario 2</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/materialpagado_h3') ?>">
                        <i class="simple-icon-clock"></i> <span class="d-inline-block">Horario 3</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/materialpagado_h4') ?>">
                        <i class="simple-icon-clock"></i> <span class="d-inline-block">Horario 4</span>
                    </a>
                </li>
                <li class="mt-4 mb-3 pl-3 pb-2 border-bottom">
                    <span class="text-muted text-small text-uppercase">Producción</span>
                </li>
                <li>
                    <a href="<?= base_url('admin/productionhelper') ?>">
                        <i class="simple-icon-fire"></i> <span class="d-inline-block">Auxiliar de Cocina</span>
                    </a>
                </li>
            </ul>

            <ul class="list-unstyled" data-link="entregas">
                <li>
                    <a href="<?= base_url('admin/addRoute') ?>">
                        <i class="simple-icon-map"></i> <span class="d-inline-block">Asignar Ruta</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/deliver') ?>">
                        <i class="simple-icon-user-follow"></i> <span class="d-inline-block">Asignar Entrega</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/deliverytimes') ?>">
                        <i class="simple-icon-calendar"></i> <span class="d-inline-block">Horarios de Entrega</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/deliveryfullmap') ?>">
                        <i class="simple-icon-location-pin"></i> <span class="d-inline-block">Ver Mapa</span>
                    </a>
                </li>
            </ul>

            <ul class="list-unstyled" data-link="ventas">
                <li>
                    <a href="<?= base_url('admin/top') ?>">
                        <i class="simple-icon-trophy"></i> <span class="d-inline-block">Top Ventas</span>
                    </a>
                </li>
                <li>
                    <a href="<?= base_url('admin/shipmentcosts') ?>">
                        <i class="simple-icon-calculator"></i> <span class="d-inline-block">Costos de Envío</span>
                    </a>
                </li>
            </ul>
        </div>
    </div>
</div>