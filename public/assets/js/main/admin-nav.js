/**
 * admin-nav.js  —  Navegación AJAX + Active State para el panel DORE
 *
 * Arquitectura de módulos:
 * ─────────────────────────────────────────────────────────────────
 * Cada archivo extraJS (admin_product_materials.js, etc.) registra
 * su función de inicialización así:
 *
 *   window.AdminModules.register('nombre_modulo', function init() {
 *       // setup de DataTables, select2, validate, etc.
 *   });
 *
 * admin-nav.js llama a esas funciones después de cada inyección AJAX,
 * en lugar de re-cargar los scripts (que el browser cachea y no re-ejecuta).
 *
 * Resuelve:
 *   P3 — Carga el módulo sin recargar toda la página
 *   P4 — Marca como activo el enlace correcto del menú
 *   P5 — Intercept links "Ver Detalles" dentro del contenido principal
 * ─────────────────────────────────────────────────────────────────
 */

(function ($) {
    'use strict';

    /* =========================================================
       REGISTRO GLOBAL DE MÓDULOS
       Cada extraJS registra aquí su función init.
       Los módulos se registran una sola vez al cargarse el script.
       ========================================================= */
    window.AdminModules = window.AdminModules || {
        _registry: {},

        /**
         * Llamado por cada archivo extraJS para registrar su init.
         * @param {string}   name  - Nombre único del módulo (ej. 'admin_product_materials')
         * @param {Function} initFn - Función que inicializa el módulo
         */
        register: function (name, initFn) {
            this._registry[name] = initFn;
        },

        /**
         * Ejecuta todos los módulos registrados en los scripts activos.
         * Se llama después de cada inyección AJAX.
         */
        initActive: function () {
            var self = this;
            $('script[data-module-name]').each(function () {
                var name = $(this).data('module-name');
                if (name && self._registry[name]) {
                    try {
                        self._registry[name]();
                    } catch (e) {
                        console.error('[AdminModules] Error al inicializar "' + name + '":', e);
                    }
                }
            });
        }
    };


    /* =========================================================
       ACTIVE STATE — marca el enlace del menú que coincide con la URL
       ========================================================= */
    function setActiveMenuLink(url) {
        var cleanUrl = url.split('?')[0].replace(/\/$/, '');

        $('.sub-menu li').removeClass('active');
        $('.main-menu li').removeClass('active');

        var bestMatch  = null;
        var bestLength = 0;

        $('.sub-menu a[href]').each(function () {
            var linkHref = $(this).attr('href').split('?')[0].replace(/\/$/, '');
            if (linkHref.length > 1 &&
                cleanUrl.indexOf(linkHref) === 0 &&
                linkHref.length > bestLength) {
                bestMatch  = $(this);
                bestLength = linkHref.length;
            }
        });

        if (bestMatch) {
            bestMatch.closest('li').addClass('active');

            var dataLink = bestMatch.closest('ul[data-link]').data('link');
            if (dataLink) {
                $('.main-menu a[href="#' + dataLink + '"]').closest('li').addClass('active');
                $('.sub-menu ul').hide();
                $('.sub-menu ul[data-link="' + dataLink + '"]').show();
            }
        }
    }

    // Marcar estado activo al cargar la página completa
    setActiveMenuLink(window.location.href);


    /* =========================================================
       NÚCLEO: cargar una URL por AJAX e inyectar contenido
       ========================================================= */
    var $appContainer = $('#app-container');
    var $mainContent  = $('main > .container-fluid');
    var isNavigating  = false;

    function navigateTo(href) {
        if (isNavigating) return;

        // Evitar recargar la URL actual
        var cleanCurrent = window.location.href.split('?')[0].replace(/\/$/, '');
        var cleanTarget  = href.split('?')[0].replace(/\/$/, '');
        if (cleanCurrent === cleanTarget && window.location.href === href) return;

        isNavigating = true;
        $appContainer.addClass('show-spinner');

        $.ajax({
            url:      href,
            method:   'GET',
            dataType: 'html',

            success: function (html) {
                var $response = $('<div>').append($.parseHTML(html, document, true));

                // ── 1. Inyectar SOLO el contenido del módulo ──────────────
                var $newContent = $response.find('main > .container-fluid');
                if ($newContent.length) {
                    $mainContent.html($newContent.html());
                }

                // ── 2. Cargar scripts extraJS nuevos (si aún no están) ────
                //    En lugar de re-ejecutar scripts cacheados,
                //    usamos window.AdminModules para llamar a los inits.
                //    Solo añadimos scripts que no existen ya en el DOM.
                $('script[data-module-name]').removeAttr('data-module-name');  // desactivar los previos

                $response.find('script[data-module-script]').each(function () {
                    var src        = $(this).attr('src');
                    var moduleName = $(this).data('module-name');
                    if (!src) return;

                    var alreadyLoaded = $('script[src="' + src + '"]').length > 0;

                    if (alreadyLoaded) {
                        // El script ya está en el DOM: solo marcar y llamar init
                        $('script[src="' + src + '"]').attr('data-module-name', moduleName);
                        if (moduleName && window.AdminModules._registry[moduleName]) {
                            try { window.AdminModules._registry[moduleName](); }
                            catch(e) { console.error('[AdminModules] init error:', e); }
                        }
                    } else {
                        // Script nuevo: insertar en el DOM (el browser lo ejecuta)
                        var $newScript = $('<script>', {
                            src: src,
                            'data-module-script': 'true',
                            'data-module-name':   moduleName || ''
                        });
                        $('body').append($newScript);
                        // La función init se llamará sola vía $(document).ready()
                        // porque el documento ya está listo (jQuery la ejecuta inmediatamente)
                    }
                });

                // Si la página destino no tiene extraJS, limpiar módulos activos
                if ($response.find('script[data-module-script]').length === 0) {
                    $('script[data-module-name]').removeAttr('data-module-name');
                }

                // ── 3. Re-inicializar tablas del núcleo (admin.js) ───────
                //    admin_core no tiene script tag propio pero está registrado.
                if (window.AdminModules._registry['admin_core']) {
                    try { window.AdminModules._registry['admin_core'](); }
                    catch(e) { console.error('[AdminModules] admin_core init error:', e); }
                }

                // ── 4. Actualizar URL del browser ─────────────────────────
                history.pushState({ href: href }, document.title, href);

                // ── 5. Marcar link activo en el menú ─────────────────────
                setActiveMenuLink(href);

                isNavigating = false;
                $appContainer.removeClass('show-spinner');
            },

            error: function () {
                // Fallback: navegación normal
                isNavigating = false;
                window.location.href = href;
            }
        });
    }


    /* =========================================================
       INTERCEPTAR CLICS — Sub-menú (navegación principal)
       ========================================================= */
    $(document).on('click', '.sub-menu a[href]', function (e) {
        var href = $(this).attr('href');
        if (!href || href === '#' || href.startsWith('#') || href.startsWith('javascript')) return;
        if (href.startsWith('http') && href.indexOf(window.location.hostname) === -1) return;

        e.preventDefault();
        navigateTo(href);
    });


    /* =========================================================
       INTERCEPTAR CLICS — Links DENTRO del contenido (Ver Detalles, etc.)
       Solo intercepta links que apunten a rutas del panel admin.
       ========================================================= */
    $(document).on('click', 'main a[href]', function (e) {
        var href = $(this).attr('href');
        if (!href || href === '#' || href.startsWith('#') || href.startsWith('javascript')) return;

        // Solo interceptar links que pertenezcan al panel admin
        var adminBase = $('#route').val();  // ej. "http://localhost:8080/"
        var isAdminLink = adminBase
            ? href.startsWith(adminBase + 'admin')
            : href.indexOf('/admin/') !== -1;

        if (!isAdminLink) return;

        // Permitir Ctrl+clic / botón medio (abrir en nueva pestaña)
        if (e.ctrlKey || e.metaKey || e.which === 2) return;

        // Permitir links con target="_blank"
        if ($(this).attr('target') === '_blank') return;

        e.preventDefault();
        navigateTo(href);
    });


    /* =========================================================
       SOPORTE: botones Atrás / Adelante del navegador
       ========================================================= */
    window.addEventListener('popstate', function (e) {
        if (e.state && e.state.href) {
            navigateTo(e.state.href);
        } else {
            setActiveMenuLink(window.location.href);
        }
    });

}(jQuery));
