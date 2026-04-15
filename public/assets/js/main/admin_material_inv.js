(function ($) {

    $.fn.makeInputNumeric = function () {

        function numericOnly(e) {

            var keynum = e.which || e.keyCode;
            keynum = String.fromCharCode(keynum);

            var txtControl = $(this);
            var allowNegatives = txtControl.hasClass("negatives");
            var allowDecimals = txtControl.hasClass("negatives");

            var tester = new RegExp("^[" + (allowNegatives ? "-" : "") + (allowDecimals ? "." : "") + "0-9]*$");
            if (keynum === "" || tester.test(keynum)) {
                return true;
            }
            else
                e.preventDefault();
        }

        function numericToZeroIfEmpty(e) {
            var txtControl = $(this);
            if (!txtControl.val().trim()) {
                txtControl.val("0")
            }
        }

        this.filter("input.plg-numeric").each(function () {
            var element = $(this);
            element.keypress(numericOnly);
            element.blur(numericToZeroIfEmpty)
        });
        return this;
    }

}(jQuery));


function getProductMaterialsSavingObject() {
    var object = {};

    object["tStrawberry"] = $("#formAddProductMaterials").find("#tStrawberry").getSelectedOption().val();

    $("#formAddProductMaterials").find("input.form-control").each(function () {
        var element = $(this);
        var idAttr = element.attr("id");
        object[idAttr] = $.isNumeric(element.val()) ? parseInt(element.val()) : 0;
    });

    return object;
}

function clearProductMaterialsModalFields() {
    $("#formAddProductMaterials").find(".form-control").clearValue();
    $("#formAddProductMaterials").find("#productId").val(-1);
    $("#formAddProductMaterials").find("#tImage").attr("src", "");
}

function openModalMaterialsToUpdate(data) {

    clearProductMaterialsModalFields();

    $("#addProductMaterialsLabel").text("Actualizar materiales del producto");

    $("#formAddProductMaterials").find(".form-control").each(function () {
        var element = $(this);
        var bindingField = element.data("binding-field");
        element.setValue(data[bindingField] || 0);
    });
    $("#formAddProductMaterials").find("#productId").val(data.id_producto);
    $("#formAddProductMaterials").find("#tImage").attr("src", routeProdImg + (data.imagen || "nopreview.jpg"));

    $("#modalProductMaterials").modal('show');

}


function init_products_materials_module() {
    $("#formAddProductMaterials").validate({
        rules: {
            tStrawberry: {required: true},
        },
        messages: {
            tStrawberry: {required: "Seleccione el tipo de fresa"}
        },
        errorElement: "label",
        errorPlacement: function (error, element) {
            error.addClass("invalid-feedback");
            error.insertAfter(element.parent('div'));
            element.parent('div').css('margin-bottom', '0px');
        },
        highlight: function (element, errorClass, validClass) {
            $(element).parents(".form-group").find('input,select,textarea').addClass("is-invalid").removeClass("is-valid");
            $(element).parent('div').css('margin-bottom', '0px');
        },
        unhighlight: function (element, errorClass, validClass) {
            $(element).parents(".form-group").find('input,select,textarea').addClass("is-valid").removeClass("is-invalid");
            // $(element).parent('div').css('margin-bottom', '1rem');
        },
        submitHandler: function () {

            var data = {
                data: getProductMaterialsSavingObject()
            };

            $.ajax({
                // --- NUEVA RUTA CI4 ---
                url: route + 'admin/api/ingredientes/guardar',
                type: 'POST',
                dataType: 'JSON',
                data: data,
                beforeSend: function () {
                    msgbox('loading');
                },
                success: function (response) {

                    $("#modalProductMaterials").modal('hide');

                    if (response.success) {
                        msgbox('success', 'Se guardó correctamente');
                    }
                    else {
                        msgbox('error', 'Ocurrio un error al guardar los datos. Intente nuevamente.');
                    }
                }
            });
        },
        error: function (error) {
            msgbox('error', 'Ocurrio un error al guardar los datos. Intente nuevamente.');
        }
    });

    $("body").on('click', '.btnEditMaterials', function () {
        var productId = $(this).data("product-id");

        $.ajax({
            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/ingredientes/lista',
            type: 'POST',
            dataType: 'JSON',
            data: {productId: productId},
            beforeSend: function () {
                msgbox('loading_data');
            },
            success: function (response) {
                if (response.success) {

                    if (response.data && !$.isEmptyObject(response.data)) {
                        closeMsgBox();
                        openModalMaterialsToUpdate(response.data);
                    }
                    else {
                        msgbox('error', 'Ocurrio un error al obtener los materiales del producto. Intente nuevamente.');
                    }
                }
                else {
                    msgbox('error', 'Ocurrio un error al obtener los materiales del producto. Intente nuevamente.');
                }
            }
        });


    });

    $("input.plg-numeric").makeInputNumeric();
}


$(document).ready(function () {
    init_products_materials_module();
});


/* ── Registro en el sistema de módulos SPA ────────────────── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_material_inv', init_products_materials_module);
