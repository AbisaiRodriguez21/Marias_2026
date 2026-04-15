/**
 * admin_product_materials.js
 *
 * Gestión de materiales/ingredientes por producto.
 *
 * PATRÓN SPA:
 * ──────────────────────────────────────────────────────────────
 *  1. Todos los eventos en elementos DINÁMICOS usan $(document).on()
 *     para que funcionen aunque el HTML se inyecte por AJAX.
 *
 *  2. La función de inicialización usa .off().on() antes de re-vincular
 *     para evitar handlers duplicados si se llama varias veces
 *     (ej. navegando al mismo módulo más de una vez en la sesión SPA).
 *
 *  3. window.AdminModules.register() registra el init para que
 *     admin-nav.js lo llame después de cada inyección AJAX,
 *     en lugar de re-cargar el script.
 * ──────────────────────────────────────────────────────────────
 */

/* ── Plugin: inputs numéricos ─────────────────────────────── */
(function ($) {

    $.fn.makeInputNumeric = function () {

        function numericOnly(e) {
            var keynum = e.which || e.keyCode;
            keynum = String.fromCharCode(keynum);
            var txtControl  = $(this);
            var allowNeg    = txtControl.hasClass('negatives');
            var allowDec    = txtControl.hasClass('decimals');
            var tester = new RegExp('^[' + (allowNeg ? '-' : '') + (allowDec ? '.' : '') + '0-9]*$');
            if (keynum === '' || tester.test(keynum)) return true;
            e.preventDefault();
        }

        function toZeroIfEmpty() {
            if (!$(this).val().trim()) $(this).val('0');
        }

        return this.filter('input.plg-numeric').each(function () {
            $(this).off('keypress', numericOnly).on('keypress', numericOnly);
            $(this).off('blur',     toZeroIfEmpty).on('blur',   toZeroIfEmpty);
        });
    };

}(jQuery));


/* ── Helpers del modal de materiales ──────────────────────── */

function getProductMaterialsSavingObject() {
    var obj = {};
    obj['tStrawberry'] = $('#formAddProductMaterials').find('#tStrawberry').getSelectedOption().val();
    $('#formAddProductMaterials').find('input.form-control').each(function () {
        var id = $(this).attr('id');
        obj[id] = $.isNumeric($(this).val()) ? parseInt($(this).val()) : 0;
    });
    return obj;
}

function clearProductMaterialsModalFields() {
    $('#formAddProductMaterials').find('.form-control').clearValue();
    $('#formAddProductMaterials').find('#productId').val(-1);
    $('#formAddProductMaterials').find('#tImage').attr('src', '');
}

function openModalMaterialsToUpdate(data) {
    clearProductMaterialsModalFields();

    $('#addProductMaterialsLabel').text('Actualizar materiales del producto');

    $('#formAddProductMaterials').find('.form-control').each(function () {
        var bindingField = $(this).data('binding-field');
        $(this).setValue(data[bindingField] || 0);
    });
    $('#formAddProductMaterials').find('#productId').val(data.id_producto);

    var routeProdImg = $('#route_prod_img').val() || (($('#route').val() || '') + 'assets/img/modelos/');
    $('#formAddProductMaterials').find('#tImage').attr('src', routeProdImg + (data.imagen || 'nopreview.jpg'));

    $('#modalProductMaterials').modal('show');
}


/* ── Función principal de inicialización ──────────────────── */

function init_admin_product_materials() {

    var route = $('#route').val() || '';

    /* Validación del formulario de materiales */
    // Destruir instancia previa de validate para evitar duplicados
    var $form = $('#formAddProductMaterials');
    if ($form.length && $form.data('validator')) {
        $form.data('validator', null);
    }

    $form.validate({
        rules:   { tStrawberry: { required: true } },
        messages:{ tStrawberry: { required: 'Seleccione el tipo de fresa' } },
        errorElement: 'label',
        errorPlacement: function (error, element) {
            error.addClass('invalid-feedback');
            error.insertAfter(element.parent('div'));
            element.parent('div').css('margin-bottom', '0px');
        },
        highlight: function (element) {
            $(element).parents('.form-group').find('input,select,textarea')
                .addClass('is-invalid').removeClass('is-valid');
        },
        unhighlight: function (element) {
            $(element).parents('.form-group').find('input,select,textarea')
                .addClass('is-valid').removeClass('is-invalid');
        },
        submitHandler: function () {
            var data = { data: getProductMaterialsSavingObject() };
            $.ajax({
                url:      route + 'admin/api/ingredientes/guardar',
                type:     'POST',
                dataType: 'JSON',
                data:     data,
                beforeSend: function () { msgbox('loading'); },
                success: function (response) {
                    $('#modalProductMaterials').modal('hide');
                    if (response.success) {
                        msgbox('success', 'Se guardó correctamente');
                    } else {
                        msgbox('error', 'Ocurrió un error al guardar. Intente nuevamente.');
                    }
                }
            });
        }
    });

    /* Inputs numéricos del modal */
    $('input.plg-numeric').makeInputNumeric();
}


/* ── Eventos delegados (SIEMPRE activos, van en body una sola vez) ─
   Se usan $(document).on() para que funcionen aunque el HTML se
   inyecte dinámicamente por AJAX.
   Se usa el namespace ".productMaterials" para poder hacer .off()
   sin borrar otros handlers en body.
   ──────────────────────────────────────────────────────────────── */

// Quitar handlers previos del namespace antes de re-vincular
$(document)
    .off('click.productMaterials')
    .on('click.productMaterials', '.btnEditMaterials', function () {

        var productId = $(this).data('product-id');
        var route     = $('#route').val() || '';

        $.ajax({
            url:      route + 'admin/api/ingredientes/lista',
            type:     'POST',
            dataType: 'JSON',
            data:     { productId: productId },
            beforeSend: function () { msgbox('loading_data'); },
            success: function (response) {
                if (response.success && response.data && !$.isEmptyObject(response.data)) {
                    closeMsgBox();
                    openModalMaterialsToUpdate(response.data);
                } else {
                    msgbox('error', 'No se pudieron obtener los materiales del producto.');
                }
            }
        });
    });


/* ── Registro en el sistema de módulos SPA ────────────────── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_product_materials', init_admin_product_materials);


/* ── Carga inicial (página completa con F5) ───────────────── */
$(document).ready(function () {
    init_admin_product_materials();
});
