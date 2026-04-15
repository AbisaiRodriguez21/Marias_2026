function init_purchase(){

    // initialize datetimepickers

    $("#minDate1SinPagar").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(fd, date) {

            minDateFilter = new Date(date).getTime();

            $("#minDate1SinPagar").trigger('keyup');

        }

    });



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



    $('#minDate1SinPagar, #minDate2SinPagar').keyup(function () {

        tbListComprasSinPagar.draw();

    });



    $(".inputDayEntregaSinPagar").datepicker({

        language: 'es',

        todayButton:new Date(),

        clearButton:true,

        autoClose:true,

        dateFormat:'yyyy-mm-dd'

    });





    //sets handler for checkbox click to change status to "Entregado"

    $(document).on('click','#activeEntregaSinPagar',function(){



        var tr = $(this).parent().parent().parent('tr');



        var datos = tbListComprasSinPagar.row(tr).data();
        



        $.ajax({



            type:'POST',


            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/entrega/activar',



            dataType:'JSON',



            data:{'order':datos.numeroOrden},



            beforeSend:function(){



                msgbox('loading');



            },



            success:function(response,status){



                if (response.status == 'success') {



                    msgbox('success','Envio actualizado exitosamente');



                    tbListComprasSinPagar.ajax.reload();



                }else{



                    msgbox('error','Ocurrio un error intentalo nuevamente');



                }



            }



        });



    });
    
    $(document).on('click', '#btnPreparadoSinPagar', function () {


        var tr = $(this).parent().parent().parent('tr');



        var dato = tbListComprasSinPagar.row(tr).data();
        console.log(dato.numeroOrden);

        $.ajax({



            type:'POST',


            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/cocina/preparado',



            dataType:'JSON',



            data:{'order':dato.numeroOrden},

            success:function(response,status){
                //console.log(response.status);



                if (response.status == 'success') {



                    msgbox('success','Se actualizado exitosamente');



                    tbListComprasSinPagar.ajax.reload();



                }else{



                    msgbox('error','Ocurrio un error intentalo nuevamente');



                }

                

            }



        });



    });
    





    //updating client data

    $(document).on('click', '#btnModalEditClientSinPagar', function () {

        var datos = "";

        var tr = $(this).parent().parent().parent('tr');

        var datos = tbListComprasSinPagar.row(tr).data();

        dataModalClientSinPagar(datos);

    });



    $("#formUpdateClientSinPagar").submit(function (event) {

        event.preventDefault();

        $.ajax({

            type: 'POST',

            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/cliente/actualizar',

            dataType: 'JSON',

            data: $(this).serialize(),

            beforeSend: function () {

                msgbox('loading');

            },

            success: function (response, status) {

                if (response == 'success') {

                    $("#modalEditDataClientSinPagar").modal('hide');

                    msgbox('success', 'Datos actualizados exitosamente');

                    $("#tbListComprasSinPagar").DataTable().ajax.reload();

                } else {

                    msgbox('error', 'Ocurrio un error al intentar actualizar los datos intentalo nuevamente');

                }

            }

        })

    });
    
    
      $("#formDuplicaSinPagar").submit(function (event) {

        event.preventDefault();

        $.ajax({

            type: 'POST',

            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/orden/duplicar-sin-pagar',

            dataType: 'JSON',

            data: $(this).serialize(),

            beforeSend: function () {

                msgbox('loading');

            },

            success: function (response, status) {
                
                if (response.status == 'success' && response.statusCart != 0) {
                    //console.log(response.numOrden);
                      $("#modalConfirmDupicaSinPagar").modal('hide');
                    msgbox('success', 'Datos duplicados exitosamente con el No de Orden: '+response.numOrden);
                    $("#tbListComprasSinPagar").DataTable().ajax.reload();
                    
                }
                else{
                     msgbox('error', 'Ocurrio un error al intentar actualizar los datos intentalo nuevamente');
                }

            }

        })

    });



    // deleting purchase

    $(document).on('click', '#btnModalConfirmDeleteSinPagar', function () {

        var tr = $(this).parents().parents().parents('tr');

        var data = tbListComprasSinPagar.row(tr).data();

        $("#numOrden").val(data.numeroOrden);

        $("#nameClientDeleteSinPagar").text(data.nombreCliente);

        $("#modalConfirmDropSinPagar").modal('show');

    });
    
    $(document).on('click', '#btnModalConfirmDuplicarSinPagar', function () {

        var tr = $(this).parents().parents().parents('tr');

        var data = tbListComprasSinPagar.row(tr).data();

        $("#numeroOrdenDuplicaSinPagar").val(data.numeroOrden);
        
        $("#diaEntregaDuplicaSinPagar").val(data.diaEntrega);
        
        $("#horaEntregaDuplicaSinPagar").val(data.horaEntrega);

        $("#modalConfirmDupicaSinPagar").modal('show');

    });



    $("#btnDeleteClientSinPagar").click(function(){

        var orden = $("#numOrden").val();

        $.ajax({

            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/compra/eliminar',

            type:'POST',

            dataType:'JSON',

            data:{'numOrden':orden},

            beforeSend:function(){

                msgbox('loading');

            },

            success:function(response){

                $("#modalConfirmDropSinPagar").modal('hide');

                if (response.status == 'success') {

                    tbListComprasSinPagar.ajax.reload();

                    msgbox('success','Compra eliminada exitosamente');

                }else{

                    msgbox('error','Ocurrio un error inesperado intentalo nuevamente');

                }

            }

        });

    });





    // Consultar compra especifica

    $(document).on('change', '#selectModelSinPagar', function () {

        var data = {model: $(this).val(), orden: $("#inputOrderSinPagar").val()};

        $.ajax({

            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/compra/detalle',

            type: 'POST',

            dataType: 'JSON',

            data: data,

            beforeSend: function () {

            },

            success: function (response) {

                $("#inputNameSinPagar").val(response.nombreCliente);

                $("#inputPhoneSinPagar").val(response.telefonoCliente);

                $("#inputDayEntregaSinPagar").val(response.diaEntrega);

                $("#areaNotaSinPagar").val(response.nota);

            }

        });

    });



    
    
    var tbListComprasSinPagar = $("#tbListComprasSinPagar").DataTable({
        "pageLength": 100,

        "destroy":true,

        "processing": true,
        
        "order": [ 7, 'asc' ],

        ajax:{

            method:'POST',

            dataType:'JSON',

            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/compras/sin-pagar',

            dataSrc:'data'

        },

        columns:[

            {data: 'diaEntrega'},

            {data: 'horaEntrega'},

            {data: 'numeroOrden'},

            {data: 'nombreCliente'},
            
            {data: 'chofer'},
            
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

                        return '<span class="badge badge-danger" style="cursor: pointer" data-toggle="popover" title="Datos de envío" data-placement="top" data-content="' + content + '">DOMICILIO - SinPagar</span>';

                    }

                }

            },
            
             {

                data: 'statusPago',

                className: "text-center",

                render: function ( data, type, row, meta )  {

                    if (data == '0') {

                        // label = '<span class="fas fa-times-circle fa-2x text-danger"></span>';



                        return `<button type="button" class="btn btn-outline-primary btn-sm btnModalPaymentSinPagar" data-toggle="modal" data-target="#modalPaymentSinPagar">Pagar</button>`;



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

                        icon = `B-<span class="fas fa-ban noImgBaucher"></span>`;

                    } else {

                        icon = `A-<span class="fas fa-image yesImgBaucher" id="yesImgBaucherSinPagar" data-img="${route + 'assets/img/baucher/' + data}"></span>`;                  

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

                                <input type="checkbox" class="switch-input" id="activeEntregaSinPagar">

                                <span class="switch-label" data-on="On" data-off="Off"></span>

                                <span class="switch-handle"></span>

                              </label>

                        `;

                    }else if(data == '2'){

                        stEnvio = `

                            <span class="badge badge-warning">EN SinPagar</span><br>

                            <label class="switch switch-text switch-pill switch-warning">

                                <input type="checkbox" class="switch-input" id="activeEntregaSinPagar">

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

                                <input type="checkbox" class="switch-input" id="btnPreparadoSinPagar">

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

                <div class="btn-group" role="group" aria-label="action"><button type="button" class="btn btn-primary" id="btnModalEditClientSinPagar"><span class="fa fa-pencil-alt"></span></button>

                <button type="button" class="btn btn-danger" id="btnModalConfirmDeleteSinPagar"><span class="fa fa-trash-alt"></span></button>
                <button type="button" class="btn btn-success" id="btnModalConfirmDuplicarSinPagar">
                
                <span class="fa fa-copy"></span></button>
                </div>

                `}

        ]

    });
    //adds datatable filtering function

    








    
    
    
    $.fn.dataTable.ext.search.push(function (settings, data, dataIndex) {



        // filters values

        var dateMin = parseInt(new Date($('#minDate1SinPagar').val()).getTime());

        var dateMax = parseInt(new Date($('#minDate2SinPagar').val()).getTime());

        //var fStatus = $("#cbPurchaseStatus option:selected").val();



        //data values to match

        var date = parseFloat(new Date(data[0]).getTime()) || 0;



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
    
     $(document).on('click', '#yesImgBaucherSinPagar', function () {

        var img = $(this).data('img');

        $("#imgBaucherSinPagar").show();

        $("#baucherContentSinPagar").attr('src', img);

        $('body').css('overflow', 'hidden');

    });



    $("#closeModalImg").click(function () {

        $("#imgBaucher").hide();

        $('body').css('overflow', 'auto');

    });
    
     $("#closeModalImgSinPagar").click(function () {

        $("#imgBaucherSinPagar").hide();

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


    $(document).on('change', '#checkPaySinPagar', function () {



        if ($(this).is(':checked')) {

            data = {status: 1, dni: $("#dniUpdateSinPagar").val()};

        } else {

            data = {status: 0, dni: $("#dniUpdateSinPagar").val()};

        }



        $.ajax({

            type: 'POST',

            // --- NUEVA RUTA CI4 ---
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

            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/pagos/actualizar',

            dataType: 'JSON',

            data: data,

            beforeSend: function () {

                msgbox('loading');

            },

            success: function (response, status) {

                tbListCompras.ajax.reload();

                $("#modalPayment").modal('hide');
                console.log(response.status);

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