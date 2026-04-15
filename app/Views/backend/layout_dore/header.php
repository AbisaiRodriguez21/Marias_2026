<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <title>Dashboard | Dore</title>
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">

    <link rel="stylesheet" href="<?= base_url('assets/dore/font/iconsmind-s/css/iconsminds.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/font/simple-line-icons/css/simple-line-icons.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/css/fontawesome-all.min.css') ?>" />

    <link rel="stylesheet" href="<?= base_url('assets/dore/css/vendor/bootstrap.min.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/vendor/bootstrap.rtl.only.min.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/vendor/fullcalendar.min.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/vendor/dataTables.bootstrap4.min.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/vendor/datatables.responsive.bootstrap4.min.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/vendor/select2.min.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/vendor/perfect-scrollbar.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/vendor/glide.core.min.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/vendor/bootstrap-stars.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/vendor/nouislider.min.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/vendor/bootstrap-datepicker3.min.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/js/plugins/datatimepicker/datepicker.min.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/vendor/component-custom-switch.min.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/main.css') ?>" />
    <link rel="stylesheet" href="<?= base_url('assets/dore/css/dore.light.bluenavy.min.css') ?>" />
    <style>
        /* Menú lateral con tamaño estándar y texto más legible */
        .menu .main-menu ul li a {
            height: 110px !important; 
            padding: 20px 0 !important;
        }
        .menu .main-menu ul li a i {
            font-size: 32px !important; 
        }
        .menu .main-menu ul li a span {
            font-size: 14px !important;
            font-weight: 700;
        }
        /* Hacer los títulos de las fichas de productos más grandes */
        .list-item-heading {
            font-size: 1.2rem !important;
            font-weight: 700 !important;
            color: #3a3a3a;
        }
        /* Aumentar tamaño de etiquetas de stock y precio */
        .card-body p.text-muted {
            font-size: 1rem !important;
        }
    </style>
</head>

<body id="app-container" class="menu-default menu-sub-hidden show-spinner">
    <nav class="navbar fixed-top">
        <div class="d-flex align-items-center navbar-left">
            <a href="#" class="menu-button d-none d-md-block">
                <svg class="main" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 17">
                    <rect x="0.48" y="0.5" width="7" height="1" />
                    <rect x="0.48" y="7.5" width="7" height="1" />
                    <rect x="0.48" y="15.5" width="7" height="1" />
                </svg>
                <svg class="sub" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 17">
                    <rect x="1.56" y="0.5" width="16" height="1" />
                    <rect x="1.56" y="7.5" width="16" height="1" />
                    <rect x="1.56" y="15.5" width="16" height="1" />
                </svg>
            </a>

            <a href="#" class="menu-button-mobile d-xs-block d-sm-block d-md-none">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 17">
                    <rect x="0.5" y="0.5" width="25" height="1" />
                    <rect x="0.5" y="7.5" width="25" height="1" />
                    <rect x="0.5" y="15.5" width="25" height="1" />
                </svg>
            </a>

            <div class="search" data-search-path="Pages.Search.html?q=">
                <input placeholder="Buscar...">
                <span class="search-icon">
                    <i class="simple-icon-magnifier"></i>
                </span>
            </div>
        </div>

        <a class="navbar-logo" href="#">
            <span class="logo d-none d-xs-block"></span>
            <span class="logo-mobile d-block d-xs-none"></span>
        </a>

        <div class="navbar-right">
            <div class="header-icons d-inline-block align-middle">
                <div class="d-none d-md-inline-block align-text-bottom mr-3">
                    <div class="custom-switch custom-switch-primary-inverse custom-switch-small pl-1"
                         data-toggle="tooltip" data-placement="left" title="Dark Mode">
                        <input class="custom-switch-input" id="switchDark" type="checkbox" checked>
                        <label class="custom-switch-btn" for="switchDark"></label>
                    </div>
                </div>

                <div class="position-relative d-inline-block">
                    <button class="header-icon btn btn-empty" type="button" id="notificationButton"
                        data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                        <i class="simple-icon-bell"></i>
                        <span class="count">3</span>
                    </button>
                    </div>

                <button class="header-icon btn btn-empty d-none d-sm-inline-block" type="button" id="fullScreenButton">
                    <i class="simple-icon-size-fullscreen"></i>
                    <i class="simple-icon-size-actual"></i>
                </button>
            </div>

            <div class="user d-inline-block">
                <button class="btn btn-empty p-0" type="button" data-toggle="dropdown" aria-haspopup="true"
                    aria-expanded="false">
                    <span class="name">Administrador</span>
                    <span>
                        <img alt="Profile Picture" src="<?= base_url('assets/dore/img/profiles/l-1.jpg') ?>" />
                    </span>
                </button>

                <div class="dropdown-menu dropdown-menu-right mt-3">
                    <a class="dropdown-item" href="#">Mi Cuenta</a>
                    <a class="dropdown-item" href="#">Configuración</a>
                    <a class="dropdown-item" href="#" id="linkSingOut">Cerrar Sesión</a>
                </div>
            </div>
        </div>
    </nav>