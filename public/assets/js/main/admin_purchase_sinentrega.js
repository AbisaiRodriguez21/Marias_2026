function init_purchase(){


   

	


    // initialize datetimepickers (inicialización única — sin duplicados)

    $("#minDate1SinEntregar").datepicker({
        format: 'yyyy-mm-dd',
        autoclose: true,
        todayHighlight: true
    }).on('changeDate', function(e) {
        minDateFilter = new Date(e.date).getTime();
        $("#minDate1SinEntregar").trigger('keyup');
    });

    $("#minDate2SinEntregar").datepicker({
        format: 'yyyy-mm-dd',
        autoclose: true,
        todayHighlight: true
    }).on('changeDate', function(e) {
        maxDateFilter = new Date(e.date).getTime();
        $("#minDate2SinEntregar").trigger('keyup');
    });

    $('#minDate1SinEntregar, #minDate2SinEntregar').keyup(function () {
        tbListComprasSinEntregar.draw();
    });

    $(".inputDayEntregaSinEntregar").datepicker({
        format: 'yyyy-mm-dd',
        autoclose: true,
        todayHighlight: true
    });





    //sets handler for checkbox click to change status to "Entregado"

    $(document).on('click','#activeEntregaSinEntregar',function(){



        var tr = $(this).parent().parent().parent('tr');



        var datos = tbListComprasSinEntregar.row(tr).data();
		



        $.ajax({



            type:'POST',



            url:route+'admin/api/entrega/activar',



            dataType:'JSON',



            data:{'order':datos.numeroOrden},



            beforeSend:function(){



                msgbox('loading');



            },



            success:function(response,status){



                if (response.status == 'success') {



                    msgbox('success','Envio actualizado exitosamente');



                    tbListComprasSinEntregar.ajax.reload();



                }else{



                    msgbox('error','Ocurrio un error intentalo nuevamente');



                }



            }



        });



    });
	
	$(document).on('click', '#btnPreparadoSinEntregar', function () {


        var tr = $(this).parent().parent().parent('tr');



        var dato = tbListComprasSinEntregar.row(tr).data();
		console.log(dato.numeroOrden);

        $.ajax({



            type:'POST',



            url:route+'admin/api/cocina/preparado',



            dataType:'JSON',



            data:{'order':dato.numeroOrden},

			success:function(response,status){
				//console.log(response.status);



                if (response.status == 'success') {



                    msgbox('success','Se actualizado exitosamente');



                    tbListComprasSinEntregar.ajax.reload();



                }else{



                    msgbox('error','Ocurrio un error intentalo nuevamente');



                }

				

            }



        });



    });
	





    //updating client data

    $(document).on('click', '#btnModalEditClientSinEntregar', function () {

        var datos = "";

        var tr = $(this).parent().parent().parent('tr');

        var datos = tbListComprasSinEntregar.row(tr).data();

        dataModalClientSinEntregar(datos);

    });



    $("#formUpdateClientSinEntregar").submit(function (event) {

        event.preventDefault();

        $.ajax({

            type: 'POST',

            url: route + 'admin/api/cliente/actualizar',

            dataType: 'JSON',

            data: $(this).serialize(),

            beforeSend: function () {

                msgbox('loading');

            },

            success: function (response, status) {

                if (response == 'success') {

                    $("#modalEditDataClientSinEntregar").modal('hide');

                    msgbox('success', 'Datos actualizados exitosamente');

                    $("#tbListComprasSinEntregar").DataTable().ajax.reload();

                } else {

                    msgbox('error', 'Ocurrio un error al intentar actualizar los datos intentalo nuevamente');

                }

            }

        })

    });
	
	
	  $("#formDuplicaSinEntregar").submit(function (event) {

        event.preventDefault();

        $.ajax({

            type: 'POST',

            url: route + 'admin/api/orden/duplicar-sin-entregar',

            dataType: 'JSON',

            data: $(this).serialize(),

            beforeSend: function () {

                msgbox('loading');

            },

            success: function (response, status) {
				
				if (response.status == 'success' && response.statusCart != 0) {
					//console.log(response.numOrden);
					  $("#modalConfirmDupicaSinEntregar").modal('hide');
					msgbox('success', 'Datos duplicados exitosamente con el No de Orden: '+response.numOrden);
					$("#tbListComprasSinEntregar").DataTable().ajax.reload();
					
				}
				else{
					 msgbox('error', 'Ocurrio un error al intentar actualizar los datos intentalo nuevamente');
				}

            }

        })

    });



    // deleting purchase

    $(document).on('click', '#btnModalConfirmDeleteSinEntregar', function () {

        var tr = $(this).parents().parents().parents('tr');

        var data = tbListComprasSinEntregar.row(tr).data();

        $("#ordenDeleteSinEntregar").val(data.numeroOrdenSinEntregar);

        $("#nameClientDeleteSinEntregar").text(data.nombreClienteSinEntregar);

        $("#modalConfirmDropSinEntregar").modal('show');

    });
	
	$(document).on('click', '#btnModalConfirmDuplicarSinEntregar', function () {

        var tr = $(this).parents().parents().parents('tr');

        var data = tbListComprasSinEntregar.row(tr).data();

        $("#numeroOrdenDuplicaSinEntregar").val(data.numeroOrden);
		
		$("#diaEntregaDuplicaSinEntregar").val(data.diaEntrega);
		
		$("#horaEntregaDuplicaSinEntregar").val(data.horaEntrega);

        $("#modalConfirmDupicaSinEntregar").modal('show');

    });



    $("#btnDeleteClientSinEntregar").click(function(){

        var orden = $("#ordenDeleteSinEntregar").val();

        $.ajax({

            url:route+'admin/api/compra/eliminar',

            type:'POST',

            dataType:'JSON',

            data:{'numOrden':orden},

            beforeSend:function(){

                msgbox('loading');

            },

            success:function(response){

                $("#modalConfirmDropSinEntregar").modal('hide');

                if (response.status == 'success') {

                    tbListComprasSinEntregar.ajax.reload();

                    msgbox('success','Compra eliminada exitosamente');

                }else{

                    msgbox('error','Ocurrio un error inesperado intentalo nuevamente');

                }

            }

        });

    });





    // Consultar compra especifica

    $(document).on('change', '#selectModelSinEntregar', function () {

        var data = {model: $(this).val(), orden: $("#inputOrderSinEntregar").val()};

        $.ajax({

            url: route + 'admin/api/compra/detalle',

            type: 'POST',

            dataType: 'JSON',

            data: data,

            beforeSend: function () {

            },

            success: function (response) {

                $("#inputNameSinEntregar").val(response.nombreCliente);

                $("#inputPhoneSinEntregar").val(response.telefonoCliente);

                $("#inputDayEntregaSinEntregar").val(response.diaEntrega);

                $("#areaNotaSinEntregar").val(response.nota);

            }

        });

    });



	
	
	var tbListComprasSinEntregar = $("#tbListComprasSinEntregar").DataTable({
		"pageLength": 100,

        "destroy":true,

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/compras/sin-entregar',

            dataSrc:'data'

        },

        columns:[

            {data: 'diaEntrega'},

            {data: 'horaEntrega'},

            {data: 'numeroOrden'},

            {data: 'nombreCliente'},
			
			
			
			 {data:'tipoEntrega',

                render: function (data, type, row, meta) {

                    if (data == 'marias') {

                        return '<span class="badge badge-success">En tienda</span>';

                    } else {

                        var dTmp = row;

                        var content =

                            `<b>Órden: </b>${dTmp.numeroOrden}<br>` +

                            `<b>Entrega: </b>${dTmp.diaEntrega} ${dTmp.horaEntrega} <br>` +

                            `<b>Cliente: </b>${dTmp.nombreCliente} <br><br>` +

                            `<b>Dirección: </b><br>${dTmp.direccion} <br><br>` +

                            `<b>Caracteristicas del domicilio: </b><br>${dTmp.caracteristicasDomicilio}`;

                        return '<span class="badge badge-danger" style="cursor: pointer" data-toggle="popover" title="Datos de envío" data-placement="top" data-content="' + content + '">DOMICILIO - Ruta</span>';

                    }

                }

            },
			
			 {

                data: 'statusPago',

                className: "text-center",

                render: function ( data, type, row, meta )  {

                    if (data == '0') {

                        // label = '<span class="fas fa-times-circle fa-2x text-danger"></span>';



                        return `<button type="button" class="btn btn-outline-primary btn-sm btnModalPaymentSinEntregar" data-toggle="modal" data-target="#modalPaymentSinEntregar">Pagar</button>`;



                    } else if (data == '1') {

                        var content = '';

                        switch (parseInt(row.tipoPago)) {

                            case 0: content+= "<b>Tipo de pago: </b> Desconocido<br>"; break;

                            case 1: content+= "<b>Tipo de pago: </b> PayPal<br>"; break;

                            default: content+= "<b>Tipo de pago: </b> Transferencia<br>"; break;

                        }

                        content+= "<b>Monto del pago: </b> $"+row.montoPago+"<br>";

                        content += "<b>Fecha del pago: </b> " + row.fechaPago.split(" ")[0] + "<br>";

                        content += "<b>Hora del pago: </b> " + row.fechaPago.split(" ")[1] + "<br>";



                        return '<span class="fa fa-check-circle fa-2x text-success" style="cursor: pointer" data-toggle="popover" title="Pagado" data-placement="top" data-content="' + content + '"></span>';

                    } else {

                        return '<span class="fa fa-exclamation-triangle fa-2x text-danger"></span>';

                    }

                }

            },

            {

                data: 'baucher',

                className: "text-center",

                render: function (data) {

                    if (data == '0') {

                        icon = `<span class="fas fa-ban noImgBaucher"></span>`;

                    } else {

                        icon = `<span class="fas fa-image yesImgBaucher" id="yesImgBaucherSinEntregar" data-img="${route + 'assets/img/baucher/' + data}"></span>`;

                    }

                    return icon;

                }

            },
			
			{data:'statusEnvio',

                render:function(data,status,row){

                    if (data == '1') {

                        stEnvio = `

							<span class="badge badge-primary">EN MARIAS</span><br>

							<label class="switch switch-text switch-pill switch-primary">

			                    <input type="checkbox" class="switch-input" id="activeEntregaSinEntregar">

			                    <span class="switch-label" data-on="On" data-off="Off"></span>

			                    <span class="switch-handle"></span>

			                  </label>

						`;

                    }else if(data == '2'){

                        stEnvio = `

							<span class="badge badge-warning">EN RUTA</span><br>

							<label class="switch switch-text switch-pill switch-warning">

			                    <input type="checkbox" class="switch-input" id="activeEntregaSinEntregar">

			                    <span class="switch-label" data-on="On" data-off="Off"></span>

			                    <span class="switch-handle"></span>

			                  </label>

						`;

                    }else if(data == '3'){

                        stEnvio = '<span class="badge badge-success">ENTREGADO</span>';

                    }else{

                        stEnvio = '<span class="badge badge-danger">ERROR</span>';

                    }

                    return stEnvio;

                }

            },
			
            {data: 'telefonoCliente'},

            {data: 'allBuy',className: 'text-center'},

            {data: 'modelo'},

           

            {data: 'nota',

                render:function(data){

                    return '<span class="fa fa-sticky-note fa-2x" data-toggle="popover" title="Nota" data-placement="top" data-content="'+data+'"></span>';

                }

            },

            {data: 'location',

                render:function(data){

                    separate = data.split(';');

                    element = '';

                    for (var i = 0; i < separate.length; i++) {

                        if (separate[i] == '0') {

                            element +=`<li class='linkLocation'>sin gelocalizacion</li>`;

                        }else{

                            element +=`<li  class='linkLocation'><a href='https://www.google.com.mx/maps/place/${separate[i]}' target='_blank'>${separate[i]}</a></li>`;

                        }

                    }

                    return '<span class="fa fa-map-marker-alt fa-2x" data-toggle="popover" title="Direccion Entrega" data-placement="top" data-content="'+element+'"></span>';

                }

            },

            {data:'caracteristicasDomicilio',

                render:function(data){

                    return '<span class="fa fa-home fa-2x" data-toggle="popover" title="Caracteristicas Domicilio" data-placement="top" data-content="'+data+'"></span>';

                }

            },
			 {

                data: 'statusPreparacion',

                render: function ( data,status,row )  {

                    if (data == '0') {


                        //return `<button type="button" class="btn btn-outline-primary btn-sm" id="btnPreparado">Preparado</button>`;
						
                        return `<span class="badge badge-primary">SIN PREPARAR</span><br>

							<label class="switch switch-text switch-pill switch-primary">

			                    <input type="checkbox" class="switch-input" id="btnPreparadoSinEntregar">

			                    <span class="switch-label" data-on="On" data-off="Off"></span>

			                    <span class="switch-handle"></span>

			                  </label>`;
						



                    } else if (data == '1') {

                        
                       return '<span class="fa fa-check-circle fa-2x text-success" style="cursor: pointer" data-toggle="popover" title="Preparado" data-placement="top"></span>';
						

                    } else {

                        return '<span class="fa fa-exclamation-triangle fa-2x text-danger"></span>';

                    }

                }

            },

           

           

            {defaultContent:`

				<div class="btn-group" role="group" aria-label="action"><button type="button" class="btn btn-primary" id="btnModalEditClientSinEntregar"><span class="fa fa-pencil-alt"></span></button>

				<button type="button" class="btn btn-danger" id="btnModalConfirmDeleteSinEntregar"><span class="fa fa-trash-alt"></span></button>
				<button type="button" class="btn btn-success" id="btnModalConfirmDuplicarSinEntregar">
				
				<span class="fa fa-copy"></span></button>
				</div>

				`}

        ]

    });
    //adds datatable filtering function

	
	

    $("#minDate2SinPagar").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(fd, date) {

            maxDateFilter = new Date(this.value).getTime();

            $("#minDate2SinPagar").trigger('keyup');

        }

    });








	
	
	
    $.fn.dataTable.ext.search.push(function (settings, data, dataIndex) {



        // filters values

        var dateMin = parseInt(new Date($('#minDate1SinEntregar').val()).getTime());

        var dateMax = parseInt(new Date($('#minDate2SinEntregar').val()).getTime());

        //var fStatus = $("#cbPurchaseStatus option:selected").val();



        //data values to match — se normaliza el formato para evitar problemas con MySQL DATETIME
        var rawDate = (data[0] || '').trim().replace(' ', 'T');
        var parsedDate = new Date(rawDate);
        var date = (!isNaN(parsedDate.getTime())) ? parsedDate.getTime() : 0;



        //applying filters

        var filter_date = false;



        //applying date filter

        if (( isNaN(dateMin) && isNaN(dateMax) ) ||



            ( isNaN(dateMin) && date <= dateMax ) ||



            ( dateMin <= date && isNaN(dateMax) ) ||



            ( dateMin <= date && date <= dateMax )) {



            filter_date = true;

        }



        //applying status filter

       /* switch (fStatus) {

            case "P":

                filter_status = status.toUpperCase() != 'ENTREGADO';

                break;

            case "E":

                filter_status = status.toUpperCase() == 'ENTREGADO';

                break;
			case "C":

                filter_status = statusPago.toUpperCase() == 'PAGAR';

                break;
				
			case "S":

                filter_status = statusPago.toUpperCase() != 'PAGAR';

                break;

        }*/



        //return filter_date && filter_status;
		
		 return filter_date ;



    });





    //handler for baucher image display

    $(document).on('click', '#yesImgBaucher', function () {

        var img = $(this).data('img');

        $("#imgBaucher").show();

        $("#baucherContent").attr('src', img);

        $('body').css('overflow', 'hidden');

    });
	
	 $(document).on('click', '#yesImgBaucherSinEntregar', function () {

        var img = $(this).data('img');

        $("#imgBaucherSinEntregar").show();

        $("#baucherContentSinEntregar").attr('src', img);

        $('body').css('overflow', 'hidden');

    });



    $("#closeModalImg").click(function () {

        $("#imgBaucher").hide();

        $('body').css('overflow', 'auto');

    });
	
	 $("#closeModalImgSinEntregar").click(function () {

        $("#imgBaucherSinEntregar").hide();

        $('body').css('overflow', 'auto');

    });

	 $(document).on('click', '#yesImgBaucherSinPagar', function () {

        var img = $(this).data('img');

        $("#imgBaucherSinPagar").show();

        $("#baucherContentSinPagar").attr('src', img);

        $('body').css('overflow', 'hidden');

    });
	
	 $("#closeModalImgSinPagar").click(function () {

        $("#imgBaucherSinPagar").hide();

        $('body').css('overflow', 'auto');

    });


    //handlers for purchase payment

    $(document).on('click', 'button.btnModalPayment', function () {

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

            case 0: content+= "<b>Tipo de pago: </b> Desconocido<br>"; break;

            case 1: content+= "<b>Tipo de pago: </b> PayPal<br>"; break;

            default: content+= "<b>Tipo de pago: </b> Transferencia<br>"; break;

        }

        content+= "<b>Monto del pago: </b> $"+fullRowData.montoPago+"<br>";

        content += "<b>Fecha del pago: </b> " + fullRowData.fechaPago.split(" ")[0] + "<br>";

        content += "<b>Hora del pago: </b> " + fullRowData.fechaPago.split(" ")[1] + "<br>";



        $("#modalPaymentInfo").html(content);



        if (fullRowData.statusPago == 1) {

            $("#checkPay").prop('checked', true);

        } else {

            $("#checkPay").prop('checked', false);

        }

    });
	
	
	
    $(document).on('click', 'button.btnModalPaymentSinEntregar', function () {

        var tr = $(this).parents('tr');

        var fullRowData = tbListComprasSinEntregar.row(tr).data();



        if (fullRowData.baucher == '0') {

            $("#baucherConfirmPaymentSinEntregar").prop('src', route + 'assets/img/baucher/noBaucher.jpg');

        } else {

            $("#baucherConfirmPaymentSinEntregar").prop('src', route + 'assets/img/baucher/' + fullRowData.baucher);

        }



        $("#dniUpdateSinEntregar").val(fullRowData.numeroOrden);



        //payment info



        var content = '';

        switch (parseInt(fullRowData.tipoPago)) {

            case 0: content+= "<b>Tipo de pago: </b> Desconocido<br>"; break;

            case 1: content+= "<b>Tipo de pago: </b> PayPal<br>"; break;

            default: content+= "<b>Tipo de pago: </b> Transferencia<br>"; break;

        }

        content+= "<b>Monto del pago: </b> $"+fullRowData.montoPago+"<br>";

        content += "<b>Fecha del pago: </b> " + fullRowData.fechaPago.split(" ")[0] + "<br>";

        content += "<b>Hora del pago: </b> " + fullRowData.fechaPago.split(" ")[1] + "<br>";



        $("#modalPaymentInfoSinEntregar").html(content);



        if (fullRowData.statusPago == 1) {

            $("#checkPaySinEntregar").prop('checked', true);

        } else {

            $("#checkPaySinEntregar").prop('checked', false);

        }

    });

	$(document).on('click', 'button.btnModalPaymentSinPagar', function () {

        var tr = $(this).parents('tr');

        var fullRowData = tbListComprasSinPagar.row(tr).data();



        if (fullRowData.baucher == '0') {

            $("#baucherConfirmPaymentSinPagar").prop('src', route + 'assets/img/baucher/noBaucher.jpg');

        } else {

            $("#baucherConfirmPaymentSinPagar").prop('src', route + 'assets/img/baucher/' + fullRowData.baucher);

        }



        $("#dniUpdateSinPagar").val(fullRowData.numeroOrden);



        //payment info



        var content = '';

        switch (parseInt(fullRowData.tipoPago)) {

            case 0: content+= "<b>Tipo de pago: </b> Desconocido<br>"; break;

            case 1: content+= "<b>Tipo de pago: </b> PayPal<br>"; break;

            default: content+= "<b>Tipo de pago: </b> Transferencia<br>"; break;

        }

        content+= "<b>Monto del pago: </b> $"+fullRowData.montoPago+"<br>";

        content += "<b>Fecha del pago: </b> " + fullRowData.fechaPago.split(" ")[0] + "<br>";

        content += "<b>Hora del pago: </b> " + fullRowData.fechaPago.split(" ")[1] + "<br>";



        $("#modalPaymentInfoSinPagar").html(content);



        if (fullRowData.statusPago == 1) {

            $("#checkPaySinPagar").prop('checked', true);

        } else {

            $("#checkPaySinPagar").prop('checked', false);

        }

    });


    $(document).on('change', '#checkPaySinEntregar', function () {



        if ($(this).is(':checked')) {

            data = {status: 1, dni: $("#dniUpdateSinEntregar").val()};

        } else {

            data = {status: 0, dni: $("#dniUpdateSinEntregar").val()};

        }



        $.ajax({

            type: 'POST',

            url: route + 'admin/api/pagos/actualizar',

            dataType: 'JSON',

            data: data,

            beforeSend: function () {

                msgbox('loading');

            },

            success: function (response, status) {

                tbListComprasSinEntregar.ajax.reload();

                $("#modalPaymentSinEntregar").modal('hide');

                if (response.status == 'success') {

                    msgbox('success', 'Transacción Realizada exitosamente');

                } else if (response.status == 'warning') {

                    msgbox('warning', response.message);

                    $("#checkPaySinEntregar").prop('checked', false);

                } else {

                    msgbox('error', 'Ocurrio un error inesperado. Intente nuevamente. Si el problema persiste contacte con su Administrador');

                    $("#checkPaySinEntregar").prop('checked', false);

                }

            }

        });



    });

    $(document).on('change', '#checkPaySinPagar', function () {



        if ($(this).is(':checked')) {

            data = {status: 1, dni: $("#dniUpdateSinPagar").val()};

        } else {

            data = {status: 0, dni: $("#dniUpdateSinPagar").val()};

        }



        $.ajax({

            type: 'POST',

            url: route + 'admin/api/pagos/actualizar',

            dataType: 'JSON',

            data: data,

            beforeSend: function () {

                msgbox('loading');

            },

            success: function (response, status) {

                tbListComprasSinPagar.ajax.reload();

                $("#modalPaymentSinPagar").modal('hide');

                if (response.status == 'success') {

                    msgbox('success', 'Transacción Realizada exitosamente');

                } else if (response.status == 'warning') {

                    msgbox('warning', response.message);

                    $("#checkPaySinPagar").prop('checked', false);

                } else {

                    msgbox('error', 'Ocurrio un error inesperado. Intente nuevamente. Si el problema persiste contacte con su Administrador');

                    $("#checkPaySinPagar").prop('checked', false);

                }

            }

        });



    });

	$(document).on('change', '#checkPay', function () {



        if ($(this).is(':checked')) {

            data = {status: 1, dni: $("#dniUpdate").val()};

        } else {

            data = {status: 0, dni: $("#dniUpdate").val()};

        }



        $.ajax({

            type: 'POST',

            url: route + 'admin/api/pagos/actualizar',

            dataType: 'JSON',

            data: data,

            beforeSend: function () {

                msgbox('loading');

            },

            success: function (response, status) {

                tbListCompras.ajax.reload();

                $("#modalPayment").modal('hide');

                if (response.status == 'success') {

                    msgbox('success', 'Transacción Realizada exitosamente');

                } else if (response.status == 'warning') {

                    msgbox('warning', response.message);

                    $("#checkPay").prop('checked', false);

                } else {

                    msgbox('error', 'Ocurrio un error inesperado. Intente nuevamente. Si el problema persiste contacte con su Administrador');

                    $("#checkPay").prop('checked', false);

                }

            }

        });



    });





}


function dataModalClientSinEntregar(data) {



    var option = '';

    var modelo = data.modelo.split(',');

    var idModel = data.productoID.split(',');



    for (var i = 0; i < modelo.length; i++) {

        option += '<option value="' + idModel[i] + '">' + modelo[i] + '</option>';

    }



    $("#selectModelSinEntregar").html(option);

    $("#inputOrderSinEntregar").val(data.numeroOrden);

    $("#inputNameSinEntregar").val(data.nombreCliente);

    $("#inputPhoneSinEntregar").val(data.telefonoCliente);

    $("#inputDayEntregaSinEntregar").val(data.diaEntrega);

    $("#areaNotaSinEntregar").val(data.nota);



    if (data.horaEntrega == '0' || data.horaEntrega == "") {

        $("#inputHourEntregaSinEntregar").val(data.horaEntregaEspecial);

    } else {

        $("#inputHourEntregaSinEntregar").val(data.horaEntrega);

    }



    $("#modalEditDataClientSinEntregar").modal('show');

}

function dataModalClientSinPagar(data) {



    var option = '';

    var modelo = data.modelo.split(',');

    var idModel = data.productoID.split(',');



    for (var i = 0; i < modelo.length; i++) {

        option += '<option value="' + idModel[i] + '">' + modelo[i] + '</option>';

    }



    $("#selectModelSinPagar").html(option);

    $("#inputOrderSinPagar").val(data.numeroOrden);

    $("#inputNameSinPagar").val(data.nombreCliente);

    $("#inputPhoneSinPagar").val(data.telefonoCliente);

    $("#inputDayEntregaSinPagar").val(data.diaEntrega);

    $("#areaNotaSinPagar").val(data.nota);



    if (data.horaEntrega == '0' || data.horaEntrega == "") {

        $("#inputHourEntregaSinPagar").val(data.horaEntregaEspecial);

    } else {

        $("#inputHourEntregaSinPagar").val(data.horaEntrega);

    }



    $("#modalEditDataClientSinPagar").modal('show');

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





$(document).ready(function () {

    init_purchase();

});

/* ── Registro en el sistema de módulos SPA ────────────────── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_purchase_sinentrega', init_purchase);
