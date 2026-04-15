function getHelperDateFromHour(hour) {
    if (!hour)
        return parseInt("");


    var thour = hour.trim().split(":")[0];
    var tminute = hour.trim().split(":")[1];

    var tTime = new Date();
    tTime.setHours(parseInt(thour));
    tTime.setMinutes(parseInt(tminute));
    return parseInt(tTime.getTime());

    // return parseInt(new Date(20, 0, 1, parseInt(thour), parseInt(tminute), 0, 0).getTime());
}

function init_delivery_assignment() {

    // initialize datetimepickers
    $("#daMinDate").datepicker({
        language: 'es',
        todayButton: new Date(),
        clearButton: true,
        autoClose: true,
        dateFormat: 'yyyy-mm-dd',
        onSelect: function onSelect(fd, date) {
            $("#daMinDate").trigger('keyup');
        }
    });

    $("#daMaxDate").datepicker({
        language: 'es',
        todayButton: new Date(),
        clearButton: true,
        autoClose: true,
        dateFormat: 'yyyy-mm-dd',
        onSelect: function onSelect(fd, date) {
            $("#daMaxDate").trigger('keyup');
        }
    });

    $('#daMinHour').clockpicker({
        placement: 'bottom',
        align: 'top',
        autoclose: true,
        default: 'now',
        donetext: 'Aceptar',
        afterDone: function () {
            $("#daMinHour").trigger('keyup');
        },
    });

    $('#daMaxHour').clockpicker({
        placement: 'bottom',
        align: 'top',
        autoclose: true,
        default: 'now',
        donetext: 'Aceptar',
        afterDone: function () {
            $("#daMaxHour").trigger('keyup');
        },
    });

    $('#daMinDate, #daMaxDate,#daMinHour, #daMaxHour').keyup(function () {
        tbAddDeliver.draw();
    });

    // initializing status cb
    $('#daDeliveryAssignmentStatus').change(function () {
        tbAddDeliver.draw();
    });


    var tbAddDeliver = $("#tbAsignRoute").DataTable({
        ajax: {
            method: 'POST',
            dataType: 'JSON',
            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/entregas/lista',
            dataSrc: 'data'
        },
        columns: [
            {
                data: 'numeroOrden',
                render: function (data, type, row, meta) {
                    var rute = row['nombreRuta'];
                    if (rute == '' || rute == null) {
                        element = '<input type="checkbox" name="order[]" class="checkOnly" id="checkOnly" value="' + data + '">';
                    } else {
                        element = '<span class="fa fa-check-circle text-success"></span>';
                    }
                    return element;
                }
            },
            {data: 'diaEntrega'},
            {data: 'horaEntrega'},
            {data: 'numeroOrden'},
            {data: 'nombreCliente'},
            {
                data: 'geolocalizacion',
                render: function (data, type, row, meta) {
                    return `<a href="${'https://www.google.com.mx/maps/place/' + data}" target="_blank">${data}</a>`;
                }
            },
            {data: 'direccion'},
            {
                data: 'nombreRuta',
                render: function (data, type, row, meta) {
                    if (data == null || data == '') {
                        return `<span class="badge badge-danger">Sin asignar</span>`;
                    } else {
                        return `<span class="badge badge-primary">${data}</span>`;
                    }

                }
            },
            {
                data: 'nombreRuta',
                render: function (data, type, row, meta) {
                    if (data == null || data == '') {
                        return `<span></span>`;
                    } else {
                        var daId = row["id_entrega"];
                        return `<div><button type="button" class="btn btn-danger btn-xs btn-remove-delivery-assignment" data-assignment-id="${daId}" title="Revocar asignación de entrega"><span class="fa fa-angle-double-left"></span></button></div>`;
                    }
                }
            }
        ],
        columnDefs: [{
            "searchable": false,
            "orderable": false,
            "targets": 0
        }],
        order: [[1, "DESC"]]
    });

    $.fn.dataTable.ext.search.push(function (settings, data, dataIndex) {


        // filters values
        var dateMin = parseInt(new Date($('#daMinDate').val()).getTime());
        var dateMax = parseInt(new Date($('#daMaxDate').val()).getTime());
        var hourMin = getHelperDateFromHour($('#daMinHour').val());
        var hourMax = getHelperDateFromHour($('#daMaxHour').val());
        var fStatus = $("#daDeliveryAssignmentStatus").getSelectedOption().val();

        //data values to match
        var date = parseFloat(new Date(data[1]).getTime()) || 0;
        var hour = getHelperDateFromHour(data[2]) || 0;
        var assignedRoute = data[7].trim();

        //applying filters
        var filter_date = false;
        var filter_hour = false;
        var filter_status = false;

        console.log(hourMin, hourMax, hour);

        //applying date filter
        if (( isNaN(dateMin) && isNaN(dateMax) ) ||

            ( isNaN(dateMin) && date <= dateMax ) ||

            ( dateMin <= date && isNaN(dateMax) ) ||

            ( dateMin <= date && date <= dateMax )) {

            filter_date = true;
        }

        //applying hour filter
        if (( isNaN(hourMin) && isNaN(hourMax) ) ||

            ( isNaN(hourMin) && hour <= hourMax ) ||

            ( hourMin <= hour && isNaN(hourMax) ) ||

            ( hourMin <= hour && hour <= hourMax )) {

            filter_hour = true;
        }

        //applying status filter
        switch (fStatus) {
            case "P":
                filter_status = assignedRoute.toUpperCase() == "SIN ASIGNAR";
                break;
            case "A":
                filter_status = assignedRoute.toUpperCase() != "SIN ASIGNAR";
                break;
        }

        return filter_date && filter_hour && filter_status;

    });

    $(document).on('change', '#checkOnly', function () {
        var array = $('.checkOnly').serializeArray();
        if (array.length > 0) {
            $("#optionAddDeliver").removeClass('oculto');
            $("#quantitySelected").text(array.length + ' seleccinado');
        } else {
            $("#optionAddDeliver").addClass('oculto');
        }
    });

    $("#checkAll").on('change', function () {
        $('.checkOnly').prop('checked', $(this).prop('checked'));
        array = $('.checkOnly').serializeArray();
        if (array.length > 0) {
            $("#optionAddDeliver").removeClass('oculto');
            $("#quantitySelected").text(array.length + ' seleccinado');
        } else {
            $("#optionAddDeliver").addClass('oculto');
        }
    });

    $("#showValuesChecked").click(function (event) {
        event.preventDefault();
        var orden = [];
        $(".checkOnly:checkbox:checked").each(function (i) {
            orden[i] = $(this).val();
        });
        var deliver = $("#rutaSelected").val();
        $.ajax({
            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/entrega/asignar',
            type: 'POST',
            dataType: 'JSON',
            data: {data1: orden, data2: deliver},
            beforeSend: function () {
            },
            success: function (response) {
                console.log(response);
                if (response.status == 'success') {
                    tbAddDeliver.ajax.reload();
                }
            }
        });//termina ajax
    });


    $(document).on('click', 'button.btn-remove-delivery-assignment', function () {
        var deliveryAssignmentId = $(this).data("assignment-id");
        $.ajax({
            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/entrega/remover',
            type: 'POST',
            dataType: 'JSON',
            data: {daId: deliveryAssignmentId},
            beforeSend: function () {
                msgbox('loading');
            },
            success: function (response) {
                console.log(response);
                if (response.success) {
                    tbAddDeliver.ajax.reload();
                    msgbox('success', 'La operación se realizó exitosamente');
                }
                else {
                    alert("Ocurrió un error. Inténtelo nuevamente");
                }
            }
        });
    });

}

/* ── Registro en el sistema de módulos SPA ── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_delivery_assignment', init_delivery_assignment);

$(document).ready(function () {
    init_delivery_assignment();
});
