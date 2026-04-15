var danger, succes, info, warning;
var route = $("#urlRoute").val();
var gMappingOptions = {
    basecost: 60, //costo base para el envío en una distancia de máximo 2 km
    costbykm: 9, //costo por km extra
    sourcelocation: {lat: 19.057220, lng: -98.174691}, //coordenadas ubicación de maria´s
    defaultdestinationlocation: {lat: 19.057220, lng: -98.174691}, //coordenadas ubicación de maria´s para su uso en caso de no tener activada la geolocalización
    errorgeolocationcallback: function(){
        $("#erroGeolocalizacion").modal('show');
    } //función a invocar en caso de error al obtener la posición del DM o cliente web
};


function init(){

    function msgDialogCommon(isError, message, closeCallback) {

        var msgClass = !isError ? "msg-success" : "msg-danger";
        var msgtitle = !isError ? "Exito !" : "Error !";

        $('.container-notification')
            .append($(".container-notification").append(
                '<div class="msg-dialog ' + msgClass + '">' +
                '   <span class="fas fa-times msg-close"></span>' +
                '   <div class="success-icon"></div>' +
                '   <div class="msg-content">' +
                '       <div class="msg-title">' + msgtitle + '</div>' +
                '       <div class="msg-body">' + message + '</div>' +
                '   </div>' +
                '</div>'));

        $('.container-notification').children('.msg-dialog').delay(500).hide(function () {
            $(this).remove();

            if (closeCallback) {
                closeCallback();
            }
        });
    }


    // PASO 1 -------------------------------------------------

    function loadProduct() {
        $.ajax({
            url: route + 'customer/api/productos',
            type: 'GET',
            dataType: 'JSON',
            success: function (response, status) {
                if (response != "vacio") {
                    for (var i = 0; i < response['productos'].length; i++) {
                        data = '<div class="col-12 col-sm-4 container-products" hidden>' +
                            '<div class="c-producto">' +
                            '<img src="' + route + 'assets/img/modelos/' + response['productos'][i].Imagen + '">' +
                            '</div>' +
                            '<div class="btn-action" style="text-align: center;">' +
                            '<div class="btn-group" role="group">' +
                            '<button class="fas fa-plus" id="add-cart" data-id="' + response['productos'][i].Id_producto + '"></button>';

                        for (var j = 0; j < response['carrito'].length; j++) {
                            if (response['productos'][i].Id_producto == response['carrito'][j][0]) {
                                data += '<span class="cantidad"> | ' + response['carrito'][j][1] + ' | </span>';
                                data += '<button class="fa fa-minus" id="delete-itemcart" data-id="' + response['carrito'][j][7] + '"></button>';
                            }
                        }

                        data += '</div>' +
                            '</div>' +
                            '</div>';
                        $(".lista-products").append(data);
                    }
                } else {
                    var data = '<div class="col-12"><div class="alert alert-info">No existe ningún registro de productos</div></div>';
                    $(".lista-products").html(data);
                }
                $('.cantidad').next('span').remove();
            }
        })
    }

	//Mostrar items del carro
    function dataCart() {
        var idProduct = $('#idProduct').val();
        $.ajax({
            url: route + 'customer/api/carrito/contenido',
            type: 'POST',
            dataType: 'JSON',
            data: {'dni': idProduct},
            success: function (response) {
                if (response[0] == 'sinValor') {
                    $('#numItemCart').html('&nbsp;0&nbsp;');
                } else if (response[0] == 'empty') {
                    $('#numItemCart').html('&nbsp;0&nbsp;');
                    $('.cartContent').hide();
                } else {
                    $('#numItemCart').html('&nbsp;' + response[0]['qty'] + '&nbsp;');
                    $('#delete-itemcart').attr('data-id', response[0]['rowid']);
                    showItemsCart();
                }
            }
        });
    }

	//MOSTRAR DATOS DEL CARITO
    function showItemsCart() {
        $.ajax({
            url: route + 'customer/api/carrito',
            type: 'GET',
            dataType: 'JSON',
            success: function (response, status) {
                $("#numItemasCart").html(response.numItems);
                $("#priceTotalCart").html('$ ' + response.priceTotal);
                if (response.numItems == 0) {
                    $(".cartContent").hide();
                } else if (response.numItems > 0) {
                    $(".cartContent").show();
                    $(".lista-products").css('padding-bottom', '60px');
                }
            },
            error: function () {
                // Error silencioso — no recargar para evitar bucle infinito
                console.warn('No se pudo cargar el resumen del carrito.');
            }
        })
    }

	//agregar al carrito

    $(document).on('click', '#add-cart', function () {
        var id = $(this).data('id');
        $.ajax({
            url: route + 'customer/api/agregar',
            type: 'POST',
            dataType: 'JSON',
            data: {'id': id},
            success: function (response) {
                if (response == "agregado") {
                    msgDialogCommon(false, "Producto agregado al carrito.");
                    dataCart();
                    showItemsCart();
                } else {
                    msgDialogCommon(true, "No se pudo agregar el producto. Intenta de nuevo.");
                }
            },
            error: function (xhr) {
                msgDialogCommon(true, "Error al agregar el producto (código: " + xhr.status + "). Revisa la consola.");
                console.error('addCart error:', xhr.responseText);
            }
        });
    });

    //borra item carrito
    $(document).on('click', '#delete-itemcart', function () {
        var id = $(this).data('id');
        $.ajax({
            url: route + 'customer/api/carrito/eliminar',
            type: 'POST',
            dataType: 'JSON',
            data: {'rowid': id},
            success: function (response, status) {
                if (response == 'success') {
                    showItemsCart();
                    $("#numItemCart").html('&nbsp;0&nbsp;');

                    msgDialogCommon(false, "Producto eliminado del carrito.");
                } else {
                    msgDialogCommon(true, "Ocurrió un error inesperado inténtalo de nuevo.", function () {
                        location.reload();
                    });
                }
            },
            error: function () {
                msgDialogCommon(true, "Ocurrió un error inesperado inténtalo de nuevo.", function () {
                    location.reload();
                });


            }
        })
    });






    //PASO 2 ---------------------------------------------

    // custom delivery hour validation
    $.validator.addMethod("betweenWorkingHours", function (value, element) {

        if (element.tagName != "INPUT")
            return true;

        if (!value)
            return false;

        var hour = value.trim().split(":")[0];
        var minute = value.trim().split(":")[1];

        var beginDate = new Date(1900, 0, 1, 6, 0, 0, 0);
        var endDate = new Date(1900, 0, 1, 23, 59, 0, 0);
        var dDate = new Date(1900, 0, 1, parseInt(hour), parseInt(minute), 0, 0);

        return (dDate >= beginDate && dDate <= endDate);


    }, "Debe elegir una hora que se encuentra dentro de los horarios de trabajo (6:00 - 23:00)");

    $.validator.addMethod("afterThreeHours", function (value, element) {

        if (element.tagName != "INPUT")
            return true;

        var hourValue = value;
        var dateValue = $(element).parents(".form-group").prev().find("input.calendar").val();

        if (dateValue && hourValue) {

            var dvDay = parseInt(dateValue.split("-")[2]);
            var dvMonth = parseInt(dateValue.split("-")[1]);
            var dvYear = parseInt(dateValue.split("-")[0]);
            var dvHour = parseInt(hourValue.split(":")[0]);
            var dvMinute = parseInt(hourValue.split(":")[1]);


            var currentDate = new Date();
            var selectedDate = new Date(dvYear, dvMonth - 1, dvDay, dvHour, dvMinute, 0, 0);

            var diffHours = (selectedDate.getTime() - currentDate.getTime()) / (600 * 1000);

            return diffHours = 1;

        }

        return false;

    }, "Debe seleccionar una hora válida. Debe haber una diferencia de 1 horas (mínimo) entre la hora actual y la hora de la entrega.");


    //se establecen las validaciones de campos para los formularios
    $('form').each(function (event) {

        var elemento = $(this);
        $(this).validate({
            rules: {
                dayEntrega: "required",
                hourEntrega: {
                    required: true,
                    betweenWorkingHours: true,
                    afterThreeHours: true
                },
                nameCliente: "required",
                phoneCliente: {
                    required: true,
                    minlength: 10,
                    maxlength: 10,
                    number: true
                },
                namePersonEntrega: "required",
                phonePersonEntrega: {
                    required: true,
                    minlength: 10,
                    maxlength: 10,
                    number: true
                },
                noteArreglo: "required",
                direccionCliente: "required",
                cosEnvio: "required",
                confirmacionDomicilio: "required",
                detalleExteriorDomicilio: "required",
                descriptionDomicilio: "required"
            },
            messages: {
                dayEntrega: "Seleccione dia de entrega",
                hourEntrega: {
                    required: "Seleccione la hora de entrega"
                },
                nameCliente: "Ingrese su nombre",
                phoneCliente: {
                    required: "Ingrese su numero telefonico",
                    minlength: "El telefono debe ser de 10 digitos",
                    maxlength: "El numero telefonico debe ser de 10 digitos",
                    number: "Caracter no admitido solo numeros"
                },
                namePersonEntrega: "Campo requerido",
                phonePersonEntrega: {
                    required: "Ingrese su numero telefonico",
                    minlength: "El telefono debe ser de 10 digitos",
                    maxlength: "El numero telefonico debe ser de 10 digitos",
                    number: "Caracter no admitido solo numeros"
                },
                noteArreglo: "Agrege una nota",
                direccionCliente: "Ingrese su dirección",
                cosEnvio: "Costo de envio requerido",
                confirmacionDomicilio: "Ingrese nuevamente el domicilio de entrega para su confirmación",
                detalleExteriorDomicilio: "Ingrese detalles exteriores del domicilio para facilitar al repartidor encontrar el domicilio",
                descriptionDomicilio: "Ingrese una descripción de su domicilio",
				mailCliente: "Ingrese una dirección de correo válida"
            },
            errorElement: "label",
            errorPlacement: function (error, element) {
                error.addClass("invalid-feedback");
                if (element.prop("type") === "checkbox") {
                    error.insertAfter(element.parent("label"));
                } else {
                    error.insertAfter(element.parent('div'));
                    element.parent('div').css('margin-bottom', '0px');
                }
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
                $.ajax({
                    url: route + 'customer/api/guardar-orden',
                    type: 'POST',
                    dataType: 'JSON',
                    data: $(elemento).serialize(),
                    beforeSend: function () {
                        $(".loading").show();
                    },
                    success: function (response) {
                        console.log(response);
                        $(".loading").hide();
                        if (response.status == 'success' && response.statusCart != 0) {
                            location.reload();
                        } else if (response.status == 'success' && response.statusCart == 0) {
                            window.location.href = route + 'customer/resumen/' + response.numOrder;
                        }
                        else {
                            alert('ocurio un error');
                        }
                    }
                });//termina ajax
            },
            error: function (error) {
                $(".loading").hide();
            }
        })
    });

	
    //handler para checkbox de entrega en el mismo lugar
    $("#lugar-entrega").prop('checked', true);

    if ($("#lugar-entrega").is (':checked')) 
        
        {
            
            $('.myTab').hide();
            $('.tab-content > div').removeClass('active');
            $('.cont-radio :radio').prop('checked', false);
            $('#todo-uno').show();

            for (var i = 0; i < $('.form-entrega').length; i++) {
                $('.form-entrega')[i].reset();
            }

            $('.inputInfoClient').css('padding-bottom', '0');
        } else {
            $('.myTab').show();
            $('#todo-uno').hide();
            $('.inputInfoClient').css('padding-bottom', '60px');
        }
		
		
		

    $("#lugar-entrega").change(function () {
	
        if ($(this).is (':checked')) 
        
        {
            
            $('.myTab').hide();
            $('.tab-content > div').removeClass('active');
            $('.cont-radio :radio').prop('checked', false);
            $('#todo-uno').show();

            for (var i = 0; i < $('.form-entrega').length; i++) {
                $('.form-entrega')[i].reset();
            }

            $('.inputInfoClient').css('padding-bottom', '0');
        } else {
            $('.myTab').show();
            $('#todo-uno').hide();
            $('.inputInfoClient').css('padding-bottom', '60px');
        }
		
		
		
    });

    //handler para los radios de selección de tipo entrega (domicilio o en maria´s)
    $(".cont-radio :radio").change(function (event) {
        var rbtn = $(this);

        //verify if is delivery and is checked
        if (rbtn.hasClass("rbtn-delivery") && rbtn.isChecked()) {
            //gets map container element
            var mapContainer = rbtn.parents("div.item-purchase-container").find("div.map-container");
            if (mapContainer.length > 0 && !mapContainer.data("map")) {
                mapContainer.gmapping(gMappingOptions); //inicialización de los mapas y sus controles
            }
        }

        var id = $(this).data('id');
        $(".tab-content > #" + id).addClass('active').siblings().removeClass('active');
    });

    //delete item cart desde paso 2
    $(".btnDeleteCart").on('click', function () {
        var dataID = $(this).data('id');
        $.ajax({
            url: route + 'customer/api/carrito/eliminar',
            type: 'POST',
            dataType: 'JSON',
            data: {'rowid': dataID},
            beforeSend: function (status) {
            },
            success: function (response) {
                if (response == 'success') {
                    msgDialogCommon(false, "Producto eliminado", function () {
                        location.reload();
                    });
                } else {
                    msgDialogCommon(true, "Ocurrió un error inesperado inténtalo de nuevo.");
                }
            },
            error: function (data) {
                msgDialogCommon(true, "Ocurrió un error inesperado inténtalo de nuevo.");
            }
        })
    });

	//agregar plugins datapicker
    $('.calendar').datepicker({
        language: 'es',
        minDate: new Date(),
        dateFormat: 'yyyy-mm-dd',
        todayButton: new Date(),
        autoClose: true,
        startDate: new Date()
    });

    // $('.time').datepicker({
    //     language: 'es',
    //     timepicker: true,
    //     autoClose: true,
    //     onlyTimepicker: true,
    //     clearButton: true,
    //     timeFormat: 'hh:ii'
    // });

    $('.time').clockpicker({
        placement: 'top',
        align: 'top',
        autoclose: true,
        'default': 'now'
    });

    //mostrar picker al hacer click boton
    // $('.input-group-append').on('click', function (event) {
    //     $(this).parent('.input-group').find('input').focus();
    // });
    $('.input-group-append').not(".input-group-append-time").on('click', function (e) {
        $(this).parent('.input-group').find('input').focus();
    });
    $('.input-group-append-time').on('click', function (e) {
        e.stopPropagation();
        $(this).prev().clockpicker('show')
    });

    //mostrar y ocultar horarior
    $(document).on('change', 'select.hourEntrega', function () {

        var select = $(this);
        var container = select.parents("form.form-entrega");
        var sOption = select.getSelectedOption();

        if(sOption.data("location")){

            var deliveryGroup = sOption.data("group");
            var deliveryLocation = sOption.data("location");
            var deliveryCost = parseFloat(sOption.data("cost"));

            $("#costKilometer").val(deliveryCost);
            container.find("input[name='cosEnvio']").val(deliveryCost);
            container.find("input[name='ubicacion']").val(deliveryLocation);
            container.find("input[name='direccionCliente']").val(deliveryGroup).setDisabled();
            container.find(".map.map-control").hide();
        }
        else
        {
            $("#costKilometer").val(60);
            container.find("input[name='direccionCliente']").setEnabled();
            container.find(".map.map-control").show();
        }
    });

    $(document).on('blur', '#hourEntregaSpecial', function () {
        if ($(this).val()) {
            $(this).parent().parent().parent().find('#hourEntrega').hide();
        } else {
            $(this).parent().parent().parent().find('#hourEntrega').show();
        }
    });


    //disabling all controls for purchases that are not the first one
    $("#row-personalizado").find("div.item-purchase-container").not(":first").find("radio, input, select, button, textarea").setDisabled();
    $("#row-personalizado").find("div.item-purchase-container").not(":first").find("button, a").hide();




    // PASO 3 --------------------------------------------------

    //registrar pago boton ordenar — redirige directo a Mercado Pago
    $("#btnOrdenar").on('click', function (e) {
        var NoOrden = $("#lbnumeroOrden").text().trim();
        e.preventDefault();
        $('.loading').show();
        $.ajax({
            type: 'POST',
            url: route + 'customer/api/datos-pago',
            dataType: 'JSON',
            data: {'orden': NoOrden},
            success: function (response) {
                if (response.status == 'success' && response.init_point) {
                    // Mercado Pago — ir directo al checkout seguro
                    window.location.href = response.init_point;
                } else {
                    $('.loading').hide();
                    alert('No se pudo generar el pago. Intenta de nuevo o contacta soporte.');
                }
            },
            error: function () {
                $('.loading').hide();
                alert('Error de conexión. Verifica tu internet e intenta de nuevo.');
            }
        });
    });







	// PAGO (PASO 4) -----------------------------------------------------

    // MERCADO PAGO — botón en pago.php (fallback si el cliente llega directamente)
    $("#btnPagarMP").on('click', function () {
        var NoOrden = $(this).data('orden') || $("#numeroOrdenPagar").val();
        if (!NoOrden) { alert('No se encontró el número de orden.'); return; }
        $('.loading').show();
        $.ajax({
            type: 'POST',
            url: route + 'customer/api/datos-pago',
            dataType: 'JSON',
            data: {'orden': NoOrden},
            success: function (response) {
                if (response.status == 'success' && response.init_point) {
                    window.location.href = response.init_point;
                } else {
                    $('.loading').hide();
                    alert('No se pudo generar el pago. Intenta de nuevo o contacta soporte.');
                }
            },
            error: function () {
                $('.loading').hide();
                alert('Error de conexión. Verifica tu internet e intenta de nuevo.');
            }
        });
    });

    //Imprimir deposito
    $("#imprimir").click(function () {
        window.print();
    });

    // CERRAR SESSIÓN -----------------------------------------------------------------
    $(document).on('click', '.msg-close', function () {
        $(this).parent().remove();
    });




	/*inicializar metodos*/
    loadProduct();
    showItemsCart();
    dataCart();


}

jQuery(init);