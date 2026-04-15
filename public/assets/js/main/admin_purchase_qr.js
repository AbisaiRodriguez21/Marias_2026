function init_purchase() {

    // initialize datetimepickers

    $("#minDate1").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(fd, date) {

            minDateFilter = new Date(date).getTime();

            $("#minDate1").trigger('keyup');

        }

    });



    $("#minDate2").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(fd, date) {

            maxDateFilter = new Date(this.value).getTime();

            $("#minDate2").trigger('keyup');

        }

    });



    $('#minDate1, #minDate2').keyup(function() {

        tbListCompras.draw();

    });



    $(".inputDayEntrega").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd'

    });




    // initializing status cb

    /*    $('#cbPurchaseStatus').change(function () {

            tbListCompras.draw();

        });*/



    //sets handler for checkbox click to change status to "Entregado"

    $(document).on('click', '#activeEntrega', function() {



        var tr = $(this).parent().parent().parent('tr');



        var datos = tbListCompras.row(tr).data();




        $.ajax({



            type: 'POST',



            url: route + 'admin/api/entrega/activar',



            dataType: 'JSON',



            data: {
                'order': datos.numeroOrden
            },



            beforeSend: function() {



                msgbox('loading');



            },



            success: function(response, status) {



                if (response.status == 'success') {



                    msgbox('success', 'Envio actualizado exitosamente');



                    tbListCompras.ajax.reload();



                } else {



                    msgbox('error', 'Ocurrio un error intentalo nuevamente');



                }



            }



        });



    });
	
	$(document).on('click touchstart', '#activeEntrega', function() {



        var tr = $(this).parent().parent().parent('tr');



        var datos = tbListCompras.row(tr).data();




        $.ajax({



            type: 'POST',



            url: route + 'admin/api/entrega/activar',



            dataType: 'JSON',



            data: {
                'order': datos.numeroOrden
            },



            beforeSend: function() {



                msgbox('loading');



            },



            success: function(response, status) {



                if (response.status == 'success') {



                    msgbox('success', 'Envio actualizado exitosamente');



                    tbListCompras.ajax.reload();



                } else {



                    msgbox('error', 'Ocurrio un error intentalo nuevamente');



                }



            }



        });



    });
	

    $(document).on('click', '#btnPreparado', function() {

		
		/*var tr = $(this).parent().parent().parent('tr');

		data = tbListInventario.row(tr).data();*/
		
		
        var tr = $(this).parent().parent().parent('tr');
		
		data = tbListCompras.row(tr).data();
		
        console.log(data.numeroOrden);

        $.ajax({



            type: 'POST',



            url: route + 'admin/api/cocina/preparado',



            dataType: 'JSON',



            data: {
                'order': data.numeroOrden
            },

            success: function(response, status) {
                //console.log(response.status);



                if (response.status == 'success') {



                    msgbox('success', 'Se actualizado exitosamente');



                    tbListCompras.ajax.reload();



                } else {



                    msgbox('error', 'Ocurrio un error intentalo nuevamente');



                }



            }



        });



    });
	
	 $(document).on('click touchstart', '#btnPreparado', function() {

		
		/*var tr = $(this).parent().parent().parent('tr');

		data = tbListInventario.row(tr).data();*/
		
		
        var tr = $(this).parent().parent().parent('tr');
		
		data = tbListCompras.row(tr).data();
		
        console.log(data.numeroOrden);

        $.ajax({



            type: 'POST',



            url: route + 'admin/api/cocina/preparado',



            dataType: 'JSON',



            data: {
                'order': data.numeroOrden
            },

            success: function(response, status) {
                //console.log(response.status);



                if (response.status == 'success') {



                    msgbox('success', 'Se actualizado exitosamente');



                    tbListCompras.ajax.reload();



                } else {



                    msgbox('error', 'Ocurrio un error intentalo nuevamente');



                }



            }



        });



    });




    //updating client data

    $(document).on('click', '#btnModalEditClient', function() {

        var datos = "";

        var tr = $(this).parent().parent().parent('tr');

        var datos = tbListCompras.row(tr).data();

        dataModalClient(datos);

    });
    $(document).on('click touchstart', '#btnModalEditClient', function() {

        var datos = "";

        var tr = $(this).parent().parent().parent('tr');

        var datos = tbListCompras.row(tr).data();

        dataModalClient(datos);

    });



    $("#formUpdateClient").submit(function(event) {

        event.preventDefault();

        $.ajax({

            type: 'POST',

            url: route + 'admin/api/cliente/actualizar',

            dataType: 'JSON',

            data: $(this).serialize(),

            beforeSend: function() {

                msgbox('loading');

            },

            success: function(response, status) {

                if (response == 'success') {

                    $("#modalEditDataClient").modal('hide');

                    msgbox('success', 'Datos actualizados exitosamente');

                    $("#tbListCompras").DataTable().ajax.reload();

                } else {

                    msgbox('error', 'Ocurrio un error al intentar actualizar los datos intentalo nuevamente');

                }

            }

        })

    });


    $("#formDuplica").submit(function(event) {

        event.preventDefault();

        $.ajax({

            type: 'POST',

            url: route + 'admin/api/orden/duplicar',

            dataType: 'JSON',

            data: $(this).serialize(),

            beforeSend: function() {

                msgbox('loading');

            },

            success: function(response, status) {

                if (response.status == 'success' && response.statusCart != 0) {
                    //console.log(response.numOrden);
                    $("#modalConfirmDupica").modal('hide');
                    msgbox('success', 'Datos duplicados exitosamente con el No de Orden: ' + response.numOrden);
                    $("#tbListCompras").DataTable().ajax.reload();

                } else {
                    msgbox('error', 'Ocurrio un error al intentar actualizar los datos intentalo nuevamente');
                }

            }

        })

    });


    // deleting purchase

    $(document).on('click', '#btnModalConfirmDelete', function() {

        var tr = $(this).parents().parents().parents('tr');

        var data = tbListCompras.row(tr).data();

        $("#ordenDelete").val(data.numeroOrden);

        $("#nameClientDelete").text(data.nombreCliente);

        $("#modalConfirmDrop").modal('show');

    });
	
	 $(document).on('click touchstart', '#btnModalConfirmDelete', function() {

        var tr = $(this).parents().parents().parents('tr');

        var data = tbListCompras.row(tr).data();

        $("#ordenDelete").val(data.numeroOrden);

        $("#nameClientDelete").text(data.nombreCliente);

        $("#modalConfirmDrop").modal('show');

    });


    $(document).on('click', '#btnModalConfirmDuplicar', function() {

        var tr = $(this).parents().parents().parents('tr');

        var data = tbListCompras.row(tr).data();

        $("#numeroOrdenDuplica").val(data.numeroOrden);

        $("#diaEntregaDuplica").val(data.diaEntrega);

        $("#horaEntregaDuplica").val(data.horaEntrega);

        $("#modalConfirmDupica").modal('show');

    });
	
	$(document).on('click touchstart', '#btnModalConfirmDuplicar', function() {

        var tr = $(this).parents().parents().parents('tr');

        var data = tbListCompras.row(tr).data();

        $("#numeroOrdenDuplica").val(data.numeroOrden);

        $("#diaEntregaDuplica").val(data.diaEntrega);

        $("#horaEntregaDuplica").val(data.horaEntrega);

        $("#modalConfirmDupica").modal('show');

    });



    $("#btnDeleteClient").click(function() {

        var orden = $("#ordenDelete").val();

        $.ajax({

            url: route + 'admin/api/compra/eliminar',

            type: 'POST',

            dataType: 'JSON',

            data: {
                'numOrden': orden
            },

            beforeSend: function() {

                msgbox('loading');

            },

            success: function(response) {

                $("#modalConfirmDrop").modal('hide');

                if (response.status == 'success') {

                    tbListCompras.ajax.reload();

                    msgbox('success', 'Compra eliminada exitosamente');

                } else {

                    msgbox('error', 'Ocurrio un error inesperado intentalo nuevamente');

                }

            }

        });

    });




    // Consultar compra especifica

    $(document).on('change', '#selectModel', function() {

        var data = {
            model: $(this).val(),
            orden: $("#inputOrder").val()
        };

        $.ajax({

            url: route + 'admin/api/compra/detalle',

            type: 'POST',

            dataType: 'JSON',

            data: data,

            beforeSend: function() {

            },

            success: function(response) {

                $("#inputName").val(response.nombreCliente);

                $("#inputPhone").val(response.telefonoCliente);

                $("#inputDayEntrega").val(response.diaEntrega);

                $("#areaNota").val(response.nota);

            }

        });

    });



    // initializing data table and getting data

    var tbListCompras = $("#tbListCompras").DataTable({
        "pageLength": 100,

        "destroy": true,

        "processing": true,
		
		"order": [[ 3, "asc" ]],

        ajax: {

            method: 'POST',

            dataType: 'JSON',

            url: route + 'admin/api/compras' /* TODO: listaComprasQr no existe en Routes.php — verificar si se necesita una ruta QR específica */,

            dataSrc: 'data'

        },

        columns: [

            {
                data: 'diaEntrega'
            },

            {
                data: 'horaEntrega'
            },

            {
                data: 'numeroOrden'
            },
			
			{
                data: 'id_compra'
            },
			

            {
                data: 'nombreCliente'
            },

            {
                data: 'tipoEntrega',
                render: function(data) {

                    if (data == 'marias') {

                        return '<span class="badge badge-success">En tienda</span>';

                    } else {

                        return '<span class="badge badge-danger" style="cursor: pointer">DOMICILIO - Ruta</span>';

                    }

                }

            },

        
            {
                data: 'statusEnvio',

                render: function(data, status, row) {

                    if (data == '1') {

                        stEnvio = `

							<span class="badge badge-primary">EN MARIAS</span><br>

							<label class="switch switch-text switch-pill switch-primary">

			                    <input type="checkbox" class="switch-input" id="activeEntrega">

			                    <span class="switch-label" data-on="On" data-off="Off"></span>

			                    <span class="switch-handle"></span>

			                  </label>

						`;

                    } else if (data == '2') {

                        stEnvio = `

							<span class="badge badge-warning">EN RUTA</span><br>

							<label class="switch switch-text switch-pill switch-warning">

			                    <input type="checkbox" class="switch-input" id="activeEntrega">

			                    <span class="switch-label" data-on="On" data-off="Off"></span>

			                    <span class="switch-handle"></span>

			                  </label>

						`;

                    } else if (data == '3') {

                        stEnvio = '<span class="badge badge-success">ENTREGADO</span>';

                    } else {

                        stEnvio = '<span class="badge badge-danger">ERROR</span>';

                    }

                    return stEnvio;

                }

            },

            {
                data: 'cantidad',
                className: 'text-center'
            },

            {
                data: 'nombre'
            },



            {	
				
				 "render": function ( data, type, row, meta ) {
              return '<a href="../../qr/?idC='+row.id_compra+'" target="blank">Ver QR</a>'; },
				
               
            }

        ]



    });




    //adds datatable filtering function




    $.fn.dataTable.ext.search.push(function(settings, data, dataIndex) {



        // filters values

        var dateMin = parseInt(new Date($('#minDate1').val()).getTime());

        var dateMax = parseInt(new Date($('#minDate2').val()).getTime());

        //var fStatus = $("#cbPurchaseStatus option:selected").val();



        //data values to match

        var date = parseFloat(new Date(data[0]).getTime()) || 0;

        //var status = data[7].trim();

        //var statusPago = data[5].trim();



        //applying filters

        var filter_date = false;

        //var filter_status = false;



        //applying date filter

        if ((isNaN(dateMin) && isNaN(dateMax)) ||



            (isNaN(dateMin) && date <= dateMax) ||



            (dateMin <= date && isNaN(dateMax)) ||



            (dateMin <= date && date <= dateMax)) {



            filter_date = true;

        }



        //applying status filter

        /*switch (fStatus) {

            case "P":

                filter_status = status.toUpperCase() != 'ENTREGADO';

                break;

            case "E":

                filter_status = status.toUpperCase() == 'ENTREGADO';

                break;
			

        }*/




        //return filter_date && filter_status;

        return filter_date;



    });




    //handler for baucher image display

    $(document).on('click', '#yesImgBaucher', function() {

        var img = $(this).data('img');

        $("#imgBaucher").show();

        $("#baucherContent").attr('src', img);

        $('body').css('overflow', 'hidden');

    });
	
	$(document).on('click touchstart', '#yesImgBaucher', function() {

        var img = $(this).data('img');

        $("#imgBaucher").show();

        $("#baucherContent").attr('src', img);

        $('body').css('overflow', 'hidden');

    });




    $("#closeModalImg").click(function() {

        $("#imgBaucher").hide();

        $('body').css('overflow', 'auto');

    });




    //handlers for purchase payment

    $(document).on('click', 'button.btnModalPayment', function() {

        var tr = $(this).parents('tr');

        var fullRowData = tbListCompras.row(tr).data();



        if (fullRowData.baucher == '0') {

            $("#baucherConfirmPayment").prop('src', route + 'assets/img/baucher/noBaucher.jpg');

        } else {

            $("#baucherConfirmPayment").prop('src', route + 'assets/img/baucher/' + fullRowData.baucher);

        }



        $("#dniUpdate").val(fullRowData.numeroOrden);



        //payment info



        var content = '';

        switch (parseInt(fullRowData.tipoPago)) {

            case 0:
                content += "<b>Tipo de pago: </b> Desconocido<br>";
                break;

            case 1:
                content += "<b>Tipo de pago: </b> PayPal<br>";
                break;

            default:
                content += "<b>Tipo de pago: </b> Transferencia<br>";
                break;

        }

        content += "<b>Monto del pago: </b> $" + fullRowData.montoPago + "<br>";

        content += "<b>Fecha del pago: </b> " + fullRowData.fechaPago.split(" ")[0] + "<br>";

        content += "<b>Hora del pago: </b> " + fullRowData.fechaPago.split(" ")[1] + "<br>";



        $("#modalPaymentInfo").html(content);



        if (fullRowData.statusPago == 1) {

            $("#checkPayPag").prop('checked', true);

        } else {

            $("#checkPayPag").prop('checked', false);

        }

    });
	
	    $(document).on('click touchstart', 'button.btnModalPayment', function() {

        var tr = $(this).parents('tr');

        var fullRowData = tbListCompras.row(tr).data();



        if (fullRowData.baucher == '0') {

            $("#baucherConfirmPayment").prop('src', route + 'assets/img/baucher/noBaucher.jpg');

        } else {

            $("#baucherConfirmPayment").prop('src', route + 'assets/img/baucher/' + fullRowData.baucher);

        }



        $("#dniUpdate").val(fullRowData.numeroOrden);



        //payment info



        var content = '';

        switch (parseInt(fullRowData.tipoPago)) {

            case 0:
                content += "<b>Tipo de pago: </b> Desconocido<br>";
                break;

            case 1:
                content += "<b>Tipo de pago: </b> PayPal<br>";
                break;

            default:
                content += "<b>Tipo de pago: </b> Transferencia<br>";
                break;

        }

        content += "<b>Monto del pago: </b> $" + fullRowData.montoPago + "<br>";

        content += "<b>Fecha del pago: </b> " + fullRowData.fechaPago.split(" ")[0] + "<br>";

        content += "<b>Hora del pago: </b> " + fullRowData.fechaPago.split(" ")[1] + "<br>";



        $("#modalPaymentInfo").html(content);



        if (fullRowData.statusPago == 1) {

            $("#checkPayPag").prop('checked', true);

        } else {

            $("#checkPayPag").prop('checked', false);

        }

    });




    $(document).on('change', '#checkPayPag', function() {

        if ($(this).is(':checked')) {


            data = {
                status: 1,
                dni: $("#dniUpdate").val()
            };

        } else {

            data = {
                status: 0,
                dni: $("#dniUpdate").val()
            };

        }



        $.ajax({

            type: 'POST',

            url: route + 'admin/api/pagos/actualizar',

            dataType: 'JSON',

            data: data,

            beforeSend: function() {

                msgbox('loading');

            },

            success: function(response, status) {

                tbListCompras.ajax.reload();

                $("#modalPayment").modal('hide');

                if (response.status == 'success') {

                    msgbox('success', 'Transacción Realizada exitosamente');

                } else if (response.status == 'warning') {

                    msgbox('warning', response.message);

                    $("#checkPayPag").prop('checked', false);

                } else {

                    msgbox('error', 'Ocurrio un error inesperado. Intente nuevamente. Si el problema persiste contacte con su Administrador');

                    $("#checkPayPag").prop('checked', false);

                }

            }

        });



    });
}

function dataModalClient(data) {



    var option = '';

    var modelo = data.modelo.split(',');

    var idModel = data.productoID.split(',');



    for (var i = 0; i < modelo.length; i++) {

        option += '<option value="' + idModel[i] + '">' + modelo[i] + '</option>';

    }



    $("#selectModel").html(option);

    $("#inputOrder").val(data.numeroOrden);

    $("#inputName").val(data.nombreCliente);

    $("#inputPhone").val(data.telefonoCliente);

    $("#inputDayEntrega").val(data.diaEntrega);

    $("#areaNota").val(data.nota);



    if (data.horaEntrega == '0' || data.horaEntrega == "") {

        $("#inputHourEntrega").val(data.horaEntregaEspecial);

    } else {

        $("#inputHourEntrega").val(data.horaEntrega);

    }



    $("#modalEditDataClient").modal('show');

}




$(document).ready(function() {

    init_purchase();

});

/* ── Registro en el sistema de módulos SPA ────────────────── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_purchase_qr', init_purchase);
