function init_delivery_times() {

    initDatePickers();

    // initializing data table and getting data
    var tbListDeliveryTimes = $("#tbListDeliveryTimes").DataTable({
        "destroy": true,
        "processing": true,
        ajax: {
            method: 'POST',
            dataType: 'JSON',
            url: route + 'admin/api/horarios',
            dataSrc: 'data'
        },
        columns: [
            {data: 'grupo'},
            {data: 'horaInicio', className: "text-center"},
            {data: 'horaFin', className: "text-center"},
            {
                data: 'activo', className: "text-center",
                render: function (data) {
                    switch (parseInt(data)) {
                        case 0:
                            return `<label class="badge badge-danger">No&nbsp;</label>`;
                            break;
                        case 1:
                            return `<label class="badge badge-success">Si&nbsp;</label>`;
                            break;
                        default:
                            return "";
                    }
                }
            },
            {
                defaultContent: `
                <div class="btn-group btn-group-sm" role="group" aria-label="Basic example">
                  <button type="button" class="btn btn-success btnModalUpdateDeliveryTime"><i class="fas fa-edit"></i></button>&nbsp;
                  <button type="button" class="btn btn-danger btnModalConfirmDelete"><i class="fas fa-trash-alt"></i></button>                
                </div>`
            },
            {data: 'ubicacion'},
            {data: 'costoEnvio'}
        ],
        columnDefs: [
            {
                "targets": [5, 6],
                "visible": false,
                "searchable": false
            }
        ]
    });

    $("#formAddDeliveryTime").validate({

        rules: {
            dtGroup: {required: true},
            dtStartTime: {required: true},
            dtEndTime: {required: true},
            dtDeliveryCost: {
                required: '#dtSetDeliveryPlace:checked'
            }
        },
        messages: {
            dtGroup: {required: "Ingrese el grupo al que pertenece el horario"},
            dtStartTime: {required: "Ingrese la hora de inicio"},
            dtEndTime: {required: "Ingrese la hora de fin"},
            dtDeliveryCost: {required: "Ingrese un costo fijo de envío"},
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
                dtId: $("#dtId").val(),
                dtGroup: $("#dtGroup").val(),
                dtStartTime: $("#dtStartTime").val(),
                dtEndTime: $("#dtEndTime").val(),
                dtActive: $("#dtActive").isChecked() ? 1 : 0,
                dtSetDeliveryPlace: $("#dtSetDeliveryPlace").isChecked() ? 1 : 0,
                dtDeliveryLocation: $("#dtDeliveryLocation").val(),
                dtDeliveryCost: $("#dtDeliveryCost").val(),

            };

            $.ajax({
                url: route + 'admin/api/horario/guardar',
                type: 'POST',
                dataType: 'JSON',
                data: data,
                beforeSend: function () {
                    msgbox('loading');
                },
                success: function (response) {
                    tbListDeliveryTimes.ajax.reload();

                    $("#modalDeliveryTime").modal('hide');

                    switch (response.status) {
                        case "success":
                            msgbox('success', 'Se guardó correctamente');
                            break;
                        case "error":
                            msgbox('error', 'Ocurrio un error al guardar los datos. Intente nuevamente.');
                            break;
                    }
                }
            });
        },
        error: function (error) {
            msgbox('error', 'Ocurrio un error al guardar los datos. Intente nuevamente.');
        }
    });

    $("#btnModalAddDeliveryTime").click(function () {
        openModalDeliveryToAdd();
    });

    $("#dtSetDeliveryPlace").change(function () {
        $(".map-container").data("map").resetPosition()
        $("#dtDeliveryCost").val(0);
        if ($(this).isChecked()) {
            $(".delivery-place-container").show();
        }
        else {
            $(".delivery-place-container").hide();
        }
    });


    $(document).on('click', '.btnModalUpdateDeliveryTime', function () {
        var tr = $(this).parent().parent().parent('tr');
        var data = tbListDeliveryTimes.row(tr).data();
        openModalDeliveryToUpdate(data);
    });


    $(document).on('click', '.btnModalConfirmDelete', function () {
        var tr = $(this).parent().parent().parent('tr');
        var data = tbListDeliveryTimes.row(tr).data();

        $("#modalConfirmDelete-group").empty().text(data.grupo);
        $("#modalConfirmDelete-horary").empty().text(data.horaInicio + " - " + data.horaFin);
        $("#modalConfirmDelete-horary-id").val(data.id_horario);
        $("#modalConfirmDelete").modal('show');
    });

    $("#btnModalConfirmDelete").click(function () {
        var id = $("#modalConfirmDelete-horary-id").val();
        $.ajax({
            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/horario/eliminar',
            type: 'POST',
            dataType: 'JSON',
            data: {'dtId': id},
            beforeSend: function () {
                msgbox('loading');
            },
            success: function (response) {
                $("#modalConfirmDelete").modal('hide');
                if (response.status == 'success') {
                    tbListDeliveryTimes.ajax.reload();
                    msgbox('success', 'Horario de entrega eliminado exitosamente.');
                } else {
                    msgbox('error', 'Ocurrio un error inesperado. Intentalo nuevamente.');
                }
            }
        });
    });


    $("div.map-container").gmapping({
        showsourcemarker: false
    });

}

function getDateObjectFromString(time) {
    var tSplit = time.split(":");
    return new Date(1900, 1, 1, parseInt(tSplit[0]), tSplit[1], 0, 0);
}

function initDatePickers() {
    // $('.dt-time').datepicker({
    //     language: 'es',
    //     timepicker: true,
    //     autoClose: true,
    //     onlyTimepicker: true,
    //     clearButton: true,
    //     timeFormat: 'hh:ii'
    // });

    $('.dt-time').clockpicker({
        placement: 'bottom',
        align: 'top',
        autoclose: true,
        'default': 'now'
    });
    $('.input-group-append-time').on('click', function (e) {
        e.stopPropagation();
        $(this).prev().clockpicker('show')
    });

}

function clearModalFields() {
    // $('.dt-time').datepicker("destroy");
    $("#dtId").val(-1);
    $("#dtGroup").clearValue();

    // $("#dtStartTime").data("datepicker").date = new Date();
    // $("#dtStartTime").data("datepicker").currentDate = new Date();
    // $("#dtEndTime").data("datepicker").date = new Date();
    // $("#dtEndTime").data("datepicker").currentDate = new Date();

    $("#dtStartTime").clearValue();
    $("#dtEndTime").clearValue();
    $("#dtActive").setUnchecked();
    $("#dtSetDeliveryPlace").setUnchecked().trigger("change");

}

function openModalDeliveryToUpdate(data) {

    clearModalFields();

    $("#addDeliveryTimeLabel").text("Actualizar horario de entrega");
    $("#dtId").val(data.id_horario);
    $("#dtGroup").val(data.grupo);


    // $("#dtStartTime").data("datepicker").date = getDateObjectFromString(data.horaInicio);
    // $("#dtStartTime").data("datepicker").currentDate = getDateObjectFromString(data.horaInicio);
    $("#dtStartTime").val(data.horaInicio);

    // $("#dtEndTime").data("datepicker").date = getDateObjectFromString(data.horaInicio);
    // $("#dtEndTime").data("datepicker").currentDate = getDateObjectFromString(data.horaInicio);
    $("#dtEndTime").val(data.horaFin);

    switch (data.activo) {
        case "1":
            $("#dtActive").setChecked();
            break;
        case "0":
            $("#dtActive").setUnchecked();
            break;
    }


    if (data.ubicacion) {
        var location = {
            lat: parseFloat(data.ubicacion.split(",")[0]),
            lng: parseFloat(data.ubicacion.split(",")[1])
        }

        $("#dtSetDeliveryPlace").setChecked();
        $(".map-container").data("map").updatePosition(location);
        $("#dtDeliveryCost").val(data.costoEnvio);
        $(".delivery-place-container").show();
    }


    $("#modalDeliveryTime").modal('show');

}

function openModalDeliveryToAdd() {
    $("#addDeliveryTimeLabel").text("Agregar horario de entrega");
    clearModalFields();
    // initDatePickers();
    $("#modalDeliveryTime").modal('show');

}


$(document).ready(function () {
    init_delivery_times();
});

/* ── Registro en el sistema de módulos SPA ────────────────── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_delivery_times', init_delivery_times);
