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


function init_products_description_module() {


    // initializing data table and getting data
    var tbListDescriptions = $("#tbListDescriptions").DataTable({
        "processing": true,
        ajax: {
            method: 'POST',
            dataType: 'JSON',
            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/descripcion/lista',
            dataSrc: 'data'
        },
        columns: [
            {
                defaultContent: `
                <div class="btn-group" role="group" aria-label="action">
                    <button type="button" class="btn btn-primary btnModalEditDescription"><span class="fa fa-pencil-alt"></span></button>
                </div>
                `
            },
            {
                data: 'imagen',
                render: function (data, type, row, meta) {
                    return `<img src="${routeProdImg}${data || 'nopreview.jpg'}" width="100px" />`;
                    // if (data) {
                    //
                    // } else {
                    //     return '<span class="badge badge-danger">Sin imagen</span>';
                    // }
                }
            },
            {data: 't_fresa', className: 'text-center'},
            {data: 'no_fresas', className: 'text-center'},
            {data: 'no_fresas_cafe', className: 'text-center'},
            {data: 'no_fresas_blanca', className: 'text-center'},
            {data: 'no_rosas', className: 'text-center'},
            {data: 'espirales', className: 'text-center'},
            {data: 'puntos', className: 'text-center'},
            {data: 'rayas', className: 'text-center'},
            {data: 'figuras', className: 'text-center'},
            {data: 'lisa', className: 'text-center'},
            {data: 's_chocolate', className: 'text-center'},
            {data: 'desnuda_rayada', className: 'text-center'},
            {data: 'rosa_de_chocolate', className: 'text-center'},
            {data: 'palo_chico', className: 'text-center'},
            {data: 'palo_grande', className: 'text-center'}
        ]

    });

    $("#formAddProductDescription").validate({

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
            $(element).parent('div').css('margin-bottom', '1rem');
        },
        submitHandler: function () {

            var data = {
                data: getProductDescriptionSavingObject()
            };

            $.ajax({
                // --- NUEVA RUTA CI4 ---
                url: route + 'admin/api/descripcion/guardar',
                type: 'POST',
                dataType: 'JSON',
                data: data,
                beforeSend: function () {
                    msgbox('loading');
                },
                success: function (response) {

                    $("#modalProductDescription").modal('hide');

                    if (response.success) {
                        tbListDescriptions.ajax.reload();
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

    $("#btnModalAddDescription").click(function () {
        openModalDescriptionToAdd();
    });

    $("body").on('click', '.btnModalEditDescription', function () {
        var tr = $(this).parent().parent().parent('tr');
        var data = tbListDescriptions.row(tr).data();
        openModalDescriptionToUpdate(data);
    });

    $("input.plg-numeric").makeInputNumeric();
}

function getProductDescriptionSavingObject() {
    var object = {};

    object["tStrawberry"] = $("#tStrawberry").getSelectedOption().val();

    $("#formAddProductDescription").find("input.form-control").each(function () {
        var element = $(this);
        var idAttr = element.attr("id");
        object[idAttr] = $.isNumeric(element.val()) ? parseInt(element.val()) : 0;
    });

    return object;
}


function clearModalFields() {
    $("#formAddProductDescription").find(".form-control").clearValue();
    $("#descriptionId").val(-1);
    $("#tImage").attr("src", "");
}

function openModalDescriptionToUpdate(data) {

    clearModalFields();

    $("#addProductDescriptionLabel").text("Actualizar descripción de producto");

    $("#formAddProductDescription").find(".form-control").each(function () {
        var element = $(this);
        var bindingField = element.data("binding-field");
        element.setValue(data[bindingField] || 0);
    });

    $("#descriptionId").val(data.id_descripcion);

    $("#tImage").attr("src", routeProdImg + (data.imagen || "nopreview.jpg"));

    $("#modalProductDescription").modal('show');

}

function openModalDescriptionToAdd() {
    $("#addProductDescriptionLabel").text("Agregar descripción de producto");
    clearModalFields();
    $("#tImage").attr("src", routeProdImg + "nopreview.jpg");
    $("#modalProductDescription").modal('show');

}


$(document).ready(function () {
    init_products_description_module();
});

/* ── Registro en el sistema de módulos SPA ────────────────── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_product_descriptions', init_products_description_module);
