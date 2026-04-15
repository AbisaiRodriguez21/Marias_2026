function init_product_sorting() {
    
    // 1. Inicializar Sortable con los estilos de la nueva cuadrícula Dore
    if ($.fn.sortable) {
        $("div.content-products").sortable({
            placeholder: "col-xl-3 col-lg-4 col-12 col-sm-6 mb-4 ui-state-highlight",
            cursor: "grabbing",
            tolerance: "pointer",
            opacity: 0.8,
            revert: 250
        });
        $("div.content-products").disableSelection();
    }

    // 2. Evento de Guardar
    $("#btnSaveSorting").off('click').on('click', function (e) {
        e.preventDefault();

        // Armamos los datos EXACTAMENTE como los espera tu API en CodeIgniter
        var sorted = $("div.product-sortable").map(function (index) {
            var productId = $(this).data("product-id");
            return {
                id: productId,
                order: index + 1
            };
        }).get();

        // Efecto visual: Cambiamos el botón a "Cargando"
        var $btn = $(this);
        var originalHTML = '<i class="simple-icon-check"></i> GUARDAR ORDEN';
        $btn.html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> GUARDANDO...');
        $btn.prop('disabled', true);

        // Petición AJAX
        $.ajax({
            url: route + 'admin/api/productos/ordenar', 
            type: 'POST',
            dataType: 'JSON',
            data: { sorted: sorted },
            success: function (response) {
                
                // Restauramos el botón a la normalidad
                $btn.html(originalHTML);
                $btn.prop('disabled', false);

                if (response.success) {
                    // Como quitamos el msgbox() viejo, usamos una alerta nativa segura
                    alert('✅ ¡El orden se guardó correctamente en la base de datos!');
                } else {
                    alert('❌ Ocurrió un error al guardar los datos. Intente nuevamente.');
                }
            },
            error: function (xhr, status, error) {
                // Si falla la red o el servidor
                $btn.html(originalHTML);
                $btn.prop('disabled', false);
                
                console.error("Error en AJAX:", error);
                alert('⚠️ Hubo un error de conexión al intentar guardar.');
            }
        });
    });

}


/* ── Registro en el sistema de módulos SPA ── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_product_sorting', init_product_sorting);

$(document).ready(function () {
    init_product_sorting();
});
