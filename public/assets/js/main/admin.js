/*
        Fecha      Version 
        04-02-18   ADG0.0.1  
        Se agrega tbListUnidadMedida para listar las unidades de medida
        Se agrega tbListInventario para listar los productos en inventario
        Se agrega tbListIncidencia para listar las incidencias en los productos de almacen.
*/
var route = $("#route").val();
var routeProdImg = $("#route_prod_img").val();

function init(){

    $(document).popover({

        selector: '[data-toggle="popover"]',

        trigger: 'click',

        html: true

    });

    $(document).tooltip({

        selector: '[data-toggle="tooltip"]',

        trigger: 'hover'

    });

//################  Lista de Compras    #########################################################################


//###########################################   Modulo productos    ########################################################################

$('.img-preview').on('click',function(){

    $("#imageModel").trigger('click');

});

$("#imageModel").on('change',function(){

    if ($(this).val().length > 0) {

        $(".img-preview").css('height','auto').removeClass('preview-msg');

        $('.img-preview > .col-3').remove();

        var countFiles = $(this)[0].files.length;

        for (var i = 0; i < countFiles; i++) {

            var reader = new FileReader;

            reader.onload = function(ev){

                var element = `

                    <div class="col-3">

                        <img src="${ev.target.result}" class="thumbnail">

                    </div>

                `;

                $('.img-preview').append(element);

            }

            reader.readAsDataURL($(this)[0].files[i]);

        }

    }else{

        $(".img-preview").css('height','100px').addClass('preview-msg');

        $('.img-preview > .col-3').remove();

    }

});

$("#imageModelUpdate").change(function(){

    var element = $(this).val();

    var reader = new FileReader();

        if (element) {

        reader.readAsDataURL(this.files[0]);

        reader.onload = function(e){

            $("#showPreviewUpdate").attr('src',e.target.result);

        }

    }else{

        $("#showPreviewUpdate").attr('src',route+'assets/img/various/nopreview.jpg');

    }

});

// submit form

    $("#formAddProduct").validate({

        rules:{

            nameProduct:"required",

            modelProduct:"required",

            priceProduct:{

                required:true,

                number:true

            },

            almacenProduct:"required",

            descriptionProduct:"required",

            publicateProduct:"required"

        },

        messages:{

            nameProduct:"Ingrese nombre del producto",

            modelProduct:"Ingrese Modelo de producto",

            priceProduct:{

                required:"Ingrese precio del producto",

                number:"Intrada numerica no se aceptan caracteres"

            },

            almacenProduct:"Ingrese Cantidad en almacen",

            descriptionProduct:"Seleccione una opcion",

            publicateProduct:"Seleccione una opcion"

        },

        errorElement:"em",

        errorPlacement: function ( error, element ) {

            error.addClass( "invalid-feedback" );



            if ( element.prop( "type" ) === "checkbox" ) {

                error.insertAfter( element.parent( "label" ) );

            } else {

                error.insertAfter( element );

            }

        },

        highlight: function ( element, errorClass, validClass ) {

            $( element ).addClass( "is-invalid" ).removeClass( "is-valid" );

        },

        unhighlight: function (element, errorClass, validClass) {

            $( element ).addClass( "is-valid" ).removeClass( "is-invalid" );

            //$(element).parent('div').css('margin-bottom','1rem');

        },

        submitHandler: function () {

            var data = new FormData($("#formAddProduct")[0]);
        //echo json_encode($materiales);

            $.ajax({

                url:route+'admin/api/producto/crear',

                type:'POST',

                dataType:'JSON',

                data:data,

                processData:false,

                contentType:false,

                cache:false,

                beforeSend:function(){

                    msgbox('loading');

                },

                success:function(response){

                    var element = '';

                    if (response.status == 'success') {

                        var send = ['"'+response.data.model+'"','"'+response.data.name+'"'];

                        var pictures = response.data.imagen;

                        element += `

                        <div class="col-12 col-sm-4 col-md-3">

                            <div class="card">

                            <div id="${response.idInsert}" class="carousel slide" data-ride="carousel">

                              <div class="carousel-inner">

                                  <div class="carousel-item active">

                                      <img class="d-block w-100" src="${route+'assets/img/modelos/'+pictures[0]}" alt="First slide">

                                    </div>



                        `;

                        for (var i = 1; i < pictures.length; i++) {

                        element += `

                                <div class="carousel-item">

                                  <img class="d-block w-100" src="${route+'assets/img/modelos/'+pictures[i]}" alt="First slide">

                                </div>

                        `;

                        }

                        element += `      

                            </div>

                              <a class="carousel-control-prev" href="#${response.idInsert}" role="button" data-slide="prev">

                                <span class="carousel-control-prev-icon" aria-hidden="true"></span>

                                <span class="sr-only">Previous</span>

                              </a>

                              <a class="carousel-control-next" href="#${response.idInsert}" role="button" data-slide="next">

                                <span class="carousel-control-next-icon" aria-hidden="true"></span>

                                <span class="sr-only">Next</span>

                              </a>

                            </div>

                                <div class="card-body">

                                <input type="hidden" name="dniProduct" id="dniProduct" value="${response.idInsert}">

                                <h5 class="card-title">${response.data.model}</h5>

                                <p class="card-text">${response.data.name}</p>

                                <label>Almacen: <span class="badge badge-primary">${response.data.almacen}</span></label>

                                <label>POSTublicado: <span class="badge badge-success">${response.data.public}</span></label>

                                <label>Costo: <span class="badge badge-primary">$ ${response.data.price+'.00'}</span></label><br>                               

                                <button class="btn btn-danger" id="btnDelete"><span class="fas fa-window-close"></span></button>

                                </div>

                            </div>

                        </div>

                        `;

                        $("#content-products").append(element);

                        $("#modalAddNewProduct").modal('hide');

                        $("#formAddProduct")[0].reset();

                        $(".img-preview > .col-3").remove();

                        $(".img-preview").css('height','100px').addClass('preview-msg');

                        msgbox('success','producto agregado exitosamente');

                    }else{

                        msgbox('success','Error inesperado');

                    }

                }

            });//termina ajax

        },

        error:function(error){

            $(".loading").hide();

        }

    });

    $(document).on('click','#dropImage',function(){

        var elemt = $(this);

        var dni = elemt.prev().data('id');

        var img = elemt.prev().data('img');

        $.ajax({

            url:route+'admin/api/producto/imagen/eliminar',

            type:'POST',

            dataType:'JSON',

            data:{dni:dni,picture:img},

            cache:false,

            beforeSend:function(){

                msgbox('loading');

            },

            success:function(response){

                // console.log(response);

                if (response.status == 'success') {

                    msgbox('success','Imagen eliminada exitosamente');

                    elemt.parent().remove();

                }else{

                    msgbox('error','Ocurrio un error');

                }

            }

        });//termina ajax

    });

// delete item product  (delegado: funciona en tarjetas dinámicas)

    $(document).on('click','.btnDeleteProduct',function(){

        var dni = $(this).data("dni");

        var img = $(this).data("img");

        var element = $(this).closest('.col-xl-3, .col-lg-4, .col-md-6, .col-sm-6, .col-12');

        $.ajax({

            url:route+'admin/api/producto/eliminar',

            type:'POST',

            dataType:'JSON',

            data:{'dni':dni,'img':img},

            beforeSend:function(){

                msgbox('loading');

            },

            success:function(response){

                if (response.status == 'success') {

                    msgbox('success','Eliminacion exitosa');

                    element.remove();

                }else{

                    msgbox('error','Ocurrio un error inesperado');

                }

            }

        });//termina ajax

    });

    $("#formUpdateProducts input, #formUpdateProducts select").change(function(){

        $("#btnUpdateProduct").removeAttr('disabled',true);

    });

    $("#imageModelUpdate").on('change',function(event){

        var updateID = $("#dniUpdate").val();

        var file = new FormData();

        var archivos = $(this)[0].files.length;

        file.append('dni',updateID);

        for (var i = 0; i < archivos; i++) {

            file.append('picture[]',$(this)[0].files[i]);

        }

        $.ajax({

            url:route+'admin/api/producto/imagen/agregar',

            type:'POST',

            dataType:'JSON',

            data:file,

            cache:false,

            contentType:false,

            processData:false,

            beforeSend:function(){

            },

            xhr:function(){

                var xhr = new XMLHttpRequest();

                xhr.upload.addEventListener('progress',function(event){

                    var porcentComplete = event.loaded / event.total;

                    console.log(parseInt(porcentComplete*100)+'%');

                });

                return xhr;

            },

            success:function(response){

                console.log(response);

                if (response.status == 'success') {

                    for (var i = 0; i < response.picture.length; i++) {

                        element = `

                            <div class="col-6 col-sm-4 relative">

                                <img src="${route+'assets/img/modelos/'+response.picture[i]}" class="thumbnail" data-id="${response.idInsert[i]}" data-img="${response.picture[i]}">

                                <i class="fas fa-window-close fa-2x text-danger" id="dropImage"></i>

                            </div>

                        `;

                        $("#imgUpdate").append(element);

                        $("#imageModelUpdate").val('');

                    }

                }else{

                    alert('Ocurrio un error');

                }

            }

        });//termina ajax

    });

    $("#formUpdateProducts").submit(function(event){

        event.preventDefault();

        var data = new FormData($("#formUpdateProducts")[0]);

        $.ajax({

            url:route+'admin/api/producto/actualizar',

            type:'POST',

            dataType:'JSON',

            data:data,

            processData:false,

            cache:false,

            contentType:false,

            beforeSend:function(){

                msgbox('loading');

            },

            success:function(response){

                // console.log(response);

                if (response.status == 'success') {

                    msgbox('success','producto actualizado exitosamente');

                    $("#modalEditProduct").modal('hide');

                    // Recargar las tarjetas para reflejar el cambio de precio/datos
                    setTimeout(function(){ location.reload(); }, 800);

                }else{

                    msgbox('error','Ocurrio un error inesperado');

                }

            }

        });//termina ajax

    });

//########################################### Listar pagos ######################################################################## 


// ###############################  Pagos incompletos   ######################################################################

var tbListBuyIncompleted = $("#tbPayIncompleted").DataTable({

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/incompletos',

            dataSrc:'data'

        },

        columns:[

            {data:'numeroOrden'},

            {data:'nombreCliente'},

            {data:'telefonoCliente'},

            {data:'modelo'},

            {data:'diaEntrega'},

            {data:'subtotal'},

            {data:'fechaCaptura'},

            {defaultContent:`

                <div class="btn-group" role="group" aria-label="Basic example">

                    <button class="btn btn-success btn-sm" id="btnFreePay" data-toggle="tooltip" data-placement="top" title="Liberar Compra"><span class="fa fa-paper-plane"></span></button>

                    <button class="btn btn-danger btn-sm" id="btnModalBuyIncompleted"><span class="fa fa-trash-alt"></span></button>

                </div>

            `}

        ]

    });

// Liberar compra

    $(document).on('click','#btnFreePay',function(){

        var tr = $(this).parents().parents().parents('tr');

        var data = tbListBuyIncompleted.row(tr).data();

        $.ajax({

            url:route+'admin/api/pago-libre',

            type:'POST',

            dataType:'JSON',

            data:{orden:data.numeroOrden},

            beforeSend:function(){

            },

            success:function(response){

                console.log(response);

                if (response.status == 'success') {

                    tbListBuyIncompleted.ajax.reload();

                }else{

                    alert('Ocurrio un error intentalo de nuevo');

                }

            }

        });//termina ajax

    });

// lanzar modal eliminar pedido incompleto

    $(document).on('click','#btnModalBuyIncompleted',function(){

        var tr = $(this).parents().parents().parents('tr');

        var data = tbListBuyIncompleted.row(tr).data();

        $("#dniDropBuyIncompleted").val(data.numeroOrden);

        $("#nameIncompletedClientDrop").text(data.nombreCliente);

        $("#confirmDropBuyIncompleted").modal('show');

    });

// eliminar pedido incompleto

    $("#btnDropBuyIncompleted").on('click',function(){

        var noOrden = $("#dniDropBuyIncompleted").val();

        $.ajax({

            url:route+'admin/api/incompleto/eliminar',

            type:'POST',

            dataType:'JSON',

            data:{orden:noOrden},

            beforeSend:function(){

                msgbox('loading');

            },

            success:function(response){

                console.log(response);

                if (response.status == 'success') {

                    tbPayIncompleted.ajax.reload();

                    msgbox('success','Compra eliminada exitosamente');

                }else{

                    msgbox('error','Ocurrio un error inesperado intentalo nuevamente si el problema persiste contacte a su Administrador');

                }

            }

        });//termina ajax

    });

// SingOut admin

    $("#linkSingOut").on('click',function(){

        $.ajax({

            url:route+'home/logoutAdmin',

            type:'POST',

            dataType:'JSON',

            data:{},

            beforeSend:function(){

            },

            success:function(response){

                console.log(response);

                if (response.status == 'success') {

                    location.href = route+'login';

                }else{

                    alert('Ocurrio un error intentalo de nuevo');

                }

            }

        });//termina ajax

    });

// ######################################### Users ####################################################################

    var tbListUsers = $("#tbListUsers").DataTable({

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/usuarios',

            dataSrc:'data'

        },

        columns:[

            {data:'nombre'},

            {data:'apellido_pat'},

            {data:'apellido_mat'},

            {data:'email'},

            {data:'telefono'},

            {defaultContent:'**********'},

            {data:'tipo_usuario',

                render:function(data){

                    if (data == 'Administrador') {

                        type = '<span class="badge badge-success">Administrador</span>';

                    }else if(data == 'Estandar'){

                        type = '<span class="badge badge-primary">Estandar</span>';

                    }else if(data == 'Chofer'){

                        type = '<span class="badge badge-secondary">Chofer</span>';

                    }

                    return type;

                }

            },

            {defaultContent:`

                <div class="btn-group btn-group-sm" role="group" aria-label="Basic example">

                  <button type="button" class="btn btn-success" id="btnModalUpdateUser"><i class="fas fa-edit"></i></button>

                  <button type="button" class="btn btn-danger"><i class="fas fa-trash-alt"></i></button>                  

                </div>

                `

            }

        ]

    });



    $( "#formAddUser" ).validate( {

        rules: {

            typeUser:'required',

            nameUser:'required',

            firstName:'required',

            lastName:'required',

            phoneUser:{

                required:true,

                number:true,

                minlength:10

            },

            emailUser:{

                required:true,

                email:true

            },

            passUser:{

                required:true,

                minlength:5

            }

        },

        messages: {

            typeUser:'Selecciones tipo de usuario',

            nameUser:'Campo requerida',

            firstName:'Campo required',

            lastName:'Campo requerida',

            phoneUser:{

                required:'Campo requerida',

                number:'Solo se ecepta caracteres numericas',

                minlength:'Debe tener un tamaño de 10 caracteres'

            },

            emailUser:{

                required:'Correo requerida',

                email:'Formato de correo no valdio'

            },

            passUser:{

                required:'Contraseña requerida',

                minlength:'Maximo 5 digitos'

            }

        },

        errorElement: "em",

        errorPlacement: function ( error, element ) {

            error.addClass( "invalid-feedback" );

            if ( element.prop( "type" ) === "checkbox" ) {

                error.insertAfter( element.parent( "label" ) );

            } else {

                error.insertAfter( element );

            }

        },

        highlight: function ( element, errorClass, validClass ) {

            $( element ).addClass( "is-invalid" ).removeClass( "is-valid" );

        },

        unhighlight: function (element, errorClass, validClass) {

            $( element ).addClass( "is-valid" ).removeClass( "is-invalid" );

        },

        submitHandler: function () {

            var data = $("#formAddUser").serialize();

            $.ajax({

                url:route+'admin/api/usuario/agregar',

                type:'POST',

                dataType:'JSON',

                data:data,

                beforeSend:function(){

                },

                success:function(response){

                    console.log(response);

                    if (response.status == 'success') {

                        tbListUsers.ajax.reload();

                        $("#formAddUser")[0].reset();

                        $("#modalAddUser").modal('hide');

                    }else{

                        alert('Ocurrio un error');

                    }

                }

            });//termina ajax

        }

    } );



    $(document).on('click','#btnModalUpdateUser',function(){

        var tr = $(this).parent().parent().parent('tr');

        data = tbListUsers.row(tr).data();

        modalUserLoad(data);

    });

// Preview password

    $("#btnPeviewPass").on('click',function(event){

        event.preventDefault();

        type = $("#passUserUpdate").prop('type');

        if (type == 'password') {

            $("#passUserUpdate").prop('type','text');

            $(this).find('i').removeClass('fa-eye').addClass('fa-eye-slash');

        }else{

            $("#passUserUpdate").prop('type','password');

            $(this).find('i').removeClass('fa-eye-slash').addClass('fa-eye');

        }

    });

    $("#formUpdateUser").on('submit',function(event){

        event.preventDefault();

        var data = $(this).serialize();

        $.ajax({

            url:route+'admin/api/usuario/actualizar',

            type:'POST',

            dataType:'JSON',

            data:data,

            beforeSend:function(){

            },

            success:function(response){

                if (response.status == 'success') {

                    tbListUsers.ajax.reload();

                    $("#modalUpdateUser").modal('hide');

                }else{

                    alert('Ocurrio un error');

                }

            }

        });//termina ajax

    });

// ###########################################  ROUTES  ####################################################################



//  registrar ruta

    $( "#formAddRoute" ).validate( {

        rules: {

            nameRoute:'required',

            locationRoute:'required',

            noteRoute:'required',

            driverRoute:'required'

        },

        messages: {

            nameRoute:'Nombre de ruta requerida',

            locationRoute:'Campo obligatorio',

            noteRoute:'Campo obligatorio',

            driverRoute:'Selecciones chofer'

        },

        errorElement: "em",

        errorPlacement: function ( error, element ) {

            error.addClass( "invalid-feedback" );

            if ( element.prop( "type" ) === "checkbox" ) {

                error.insertAfter( element.parent( "label" ) );

            } else {

                error.insertAfter( element );

            }

        },

        highlight: function ( element, errorClass, validClass ) {

            $( element ).addClass( "is-invalid" ).removeClass( "is-valid" );

        },

        unhighlight: function (element, errorClass, validClass) {

            $( element ).addClass( "is-valid" ).removeClass( "is-invalid" );

        },

        submitHandler: function () {

            var data = $("#formAddRoute").serialize();

            $.ajax({

                url:route+'admin/api/ruta/agregar',

                type:'POST',

                dataType:'JSON',

                data:data,

                beforeSend:function(){

                },

                success:function(response){

                    console.log(response);

                    if (response.status == 'success') {

                        $("#formAddRoute")[0].reset();

                        info =`

                            <div class="col-12 col-sm-4 col-md-3" draggable="true" id="${'contRoad_'+response.response.id_agregar}">

                                <div class="card">

                                    <div class="card-header text-center"><i class="fas fa-truck"></i>${response.response.nombre}</div>

                                    <div class="card-body">

                                        <h3 class="text-center"><i class="fas fa-user"></i></h3>

                                        <h5 class="text-center">Conductor:</h5>

                                        <p class="card-text text-center">${response.response.user+' '+response.response.apellido_pat+' '+response.response.apellido_mat}</p>

                                    </div>

                                    <div class="card-footer">

                                        <p class="card-text text-right">

                                            <button class="btn btn-warning btn-sm" id="btnEditRoute"><i class="fas fa-edit"></i></button>

                                            <button class="btn btn-danger btn-sm"><i class="fas fa-trash-alt"></i></button>

                                        </p>

                                        <div class="editRoute" style="display: none;">

                                            <form class="formUpdateRoad" id="formUpdateRoad">

                                                <div class="form-group">

                                                    <input type="text" name="roadNameUpdate" class="form-control" value="${response.response.nombre}">

                                                </div>

                                                <div class="form-group">

                                                    <input type="text" name="roadLocationUpdate" class="form-control" value="${response.response.ubicacion}">

                                                </div>

                                                <div class="form-group">

                                                    <input type="text" name="roadNoteUpdate" class="form-control" value="${response.response.nota}">

                                                </div>

                                                <div class="form-group">

                                                    <button class="btn btn-success btn-block">Uctualizar</button>

                                                </div>

                                            </form>

                                        </div>          

                                    </div>

                                </div>      

                            </div>

                        `;

                    $("#container-routes").append(info);

                    }

                }

            });//termina ajax

        }

    } );



    $(document).on('click','#btnEditRoute',function(){

        var element = $(this).parent().parent('.card-footer').find('.editRoute').toggle('fast');

    });

        $(document).on('submit','#formUpdateRoad',function(event){

            event.preventDefault();

            console.log($(this).serialize());

        })

    // inicializar

/*ADG 0.0.1 Inicia Cambio*/
//########################################### Unidad de Medida ########################################################################   
// inicializar metodo

    
    
var tbListUnidadMedida = $("#tbListUnidadMedida").DataTable({ 


        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/udm/lista',

            dataSrc:'data'

        },

        columns:[

            {data:'clave'},

            {data:'descripcion'},

            {

                data: 'activo',

                render: function ( data,status,row )  {

                    if (data == '0') {
                        
                        return `<span class="badge badge-danger">Inactivo</span>`;




                    } else if (data == '1') {

                        
                       return `<span class="badge badge-success">Activo</span>`;
                        

                    } else {

                       return `<span class="badge badge-danger">Error</span>`;

                    }

                }

            },


             {defaultContent:`

                <div class="btn-group btn-group-sm" role="group" aria-label="Basic example">

                  <button type="button" class="btn btn-success" id="btnModalUpdateUnidadMedida"><i class="fas fa-edit"></i></button>

                  </div>

                `

            } 

        ]
        

    });

    $( "#formAddUnidadMedida" ).validate( {

        rules: {

            clave:'required',
            
            descripcion:'required'

        },

        messages: {

            clave:'Campo requeridd',
            
            descripcion:'Campo requerido'

        },

        errorElement: "em",

        errorPlacement: function ( error, element ) {

            error.addClass( "invalid-feedback" );

            if ( element.prop( "type" ) === "checkbox" ) {

                error.insertAfter( element.parent( "label" ) );

            } else {

                error.insertAfter( element );

            }

        },

        highlight: function ( element, errorClass, validClass ) {

            $( element ).addClass( "is-invalid" ).removeClass( "is-valid" );

        },

        unhighlight: function (element, errorClass, validClass) {

            $( element ).addClass( "is-valid" ).removeClass( "is-invalid" );

        },

        submitHandler: function () {
            /*alert('Entra funcion ');*/

            var data = $("#formAddUnidadMedida").serialize();

            $.ajax({

                url:route+'admin/api/udm/agregar',

                type:'POST',

                dataType:'JSON',

                data:data,

                beforeSend:function(){

                },

                success:function(response){

                    console.log(response);

                    if (response.status == 'success') {

                        tbListUnidadMedida.ajax.reload();

                        $("#formAddUnidadMedida")[0].reset();

                        $("#modalAddUnidadMedida").modal('hide');

                    }else{

                        alert('Ocurrio un error');

                    }

                }

            });//termina ajax

        }

    } );



    $(document).on('click','#btnModalUnidadMedida',function(){
        var tr = $(this).parent().parent().parent('tr');

        data = tbListUnidadMedida.row(tr).data();
        

        modalUnidadMedidaLoad(data);
        

    });
    $(document).on('click','#btnModalUpdateUnidadMedida',function(){

        var tr = $(this).parent().parent().parent('tr');

        data = tbListUnidadMedida.row(tr).data();

        modalUnidadMedidaLoad(data);

    });
    $("#formUpdateUnidadMedida").on('submit',function(event){

        event.preventDefault();

        var data = $(this).serialize();

        $.ajax({

            url:route+'admin/api/udm/actualizar',

            type:'POST',

            dataType:'JSON',

            data:data,

            beforeSend:function(){

            },

            success:function(response){

                if (response.status == 'success') {

                    tbListUnidadMedida.ajax.reload();

                    $("#modalUpdateUnidadMedida").modal('hide');

                }else{

                    alert('Ocurrio un error');

                }

            }

        });//termina ajax

    });
/****************************************INVENTARIO*********************************************************************/    
var tbListInventario = $("#tbListInventario").DataTable({ 

        ajax:{
            method:'POST',
            dataType:'JSON',
            url:route+'admin/api/inventario/lista',
            dataSrc:'data'
        },

        columns:[
            {data:'descripcion'},
            {data:'udm'},
            {data:'cantidad_fisica'},
            {data:'cantidad_logica'},   
            {data:'maximo'},
            {data:'minimo'},
            {data:'detalle_prepara'},
            {data:'fecha_alta'},
            {data:'fecha_actualizacion'},   
            {
                data: 'status',
                render: function ( data,status,row )  {
                    if (data == '0' || data == 'Inactivo') {
                        return `<span class="badge badge-danger">Inactivo</span>`;
                    } else if (data == '1' || data == 'Activo') {
                       return `<span class="badge badge-success">Activo</span>`;
                    } else {
                       return `<span class="badge badge-danger">Error</span>`;
                    }
                }
            },
            {
                data: 'ingrediente',
                render: function ( data,status,row )  {
                    if (data == '0') {
                        return `<button class="btn btn-info btn-sm">No es ingrediente</button>`;
                    } else if (data == '1') {
                       return `<button class="btn btn-info btn-sm">Es Ingrediente</button>`;
                    } else {
                       return `<span class="badge badge-danger">Error</span>`;
                    }
                }
            },
{
                "data": "id_item",
                "render": function (data, type, row) {
                    var btnEdit = '<button type="button" class="btn btn-success btn-sm" id="btnModalUpdateInventario"><i class="fas fa-edit"></i></button> ';
                    
                    var btnList = '<a href="' + route + 'admin/inventario/detalle?idItem=' + data + '" class="btn btn-warning btn-sm"><i class="fas fa-list"></i></a>';
                    
                    return '<div class="btn-group btn-group-sm" role="group" aria-label="Basic example">' + btnEdit + btnList + '</div>';
                }
            }
        ]

    });

    $( "#formAddInventario" ).validate( {

        rules: {
            
            descripcion:'required',

            id_udm:'required',

            cantidad_fisica:'required',

            maximo:'required',

            minimo:'required'

        },

        messages: {

            descripcion:'Campo Requerido',

            id_udm:'Campo Requerido',

            cantidad_fisica:'Campo Requerido',

            maximo:'Campo Requerido',

            minimo:'Campo Requerido'

        },

        errorElement: "em",

        errorPlacement: function ( error, element ) {

            error.addClass( "invalid-feedback" );

            if ( element.prop( "type" ) === "checkbox" ) {

                error.insertAfter( element.parent( "label" ) );

            } else {

                error.insertAfter( element );

            }

        },

        highlight: function ( element, errorClass, validClass ) {

            $( element ).addClass( "is-invalid" ).removeClass( "is-valid" );

        },

        unhighlight: function (element, errorClass, validClass) {

            $( element ).addClass( "is-valid" ).removeClass( "is-invalid" );

        },

        submitHandler: function () {
            /*alert('Entra funcion ');*/

            var data = $("#formAddInventario").serialize();
            //alert(data);

            $.ajax({

                url:route+'admin/api/inventario/agregar',

                type:'POST',

                dataType:'JSON',

                data:data,

                beforeSend:function(){

                },

                success:function(response){

                    console.log(response);

                    if (response.status == 'success') {

                        tbListInventario.ajax.reload();

                        $("#formAddInventario")[0].reset();

                        $("#modalAddInventario").modal('hide');

                    }else{

                        alert('Ocurrio un error');

                    }

                }

            });//termina ajax

        }

    } );

$("#activoUDMUpdate").change(function () {
        
        if ($(this).is(':checked')) {
          $("#statusActivoUDMUpdate").val($("#activoUDMUpdate").val());
            $("#inactivoUDMUpdate").checked=false;

           
        } 
    });
$("#inactivoUDMUpdate").change(function () {
        
        if ($(this).is(':checked')) {
          $("#statusActivoUDMUpdate").val($("#inactivoUDMUpdate").val());
            $("#activoUDMUpdate").checked=false;

           
        } 
    });

    $(document).on('click','#btnModalInventario',function(){
        
        var tr = $(this).parent().parent().parent('tr');

        data = tbListInventario.row(tr).data();
        

        modalInventarioLoad(data);
        

    });
    $(document).on('click','#btnModalUpdateInventario',function(){
        
        var tr = $(this).parent().parent().parent('tr');

        data = tbListInventario.row(tr).data();

        modalInventarioLoad(data);
    
        
    });
    $("#activoInventarioUpdate").change(function () {
        console.log(status);
         $("#id_statusUpdate").val($("#activoInventarioUpdate").val());
        $("#inactivoInventarioUpdate").checked=false;

        if ($(this).is(':checked')) {
          $("#id_statusUpdate").val($("#activoInventarioUpdate").val());
            $("#inactivoInventarioUpdate").checked=false;

           
        } 
    });
    $("#inactivoInventarioUpdate").change(function () {
         $("#id_statusUpdate").val($("#inactivoInventarioUpdate").val());
            $("#activoInventarioUpdate").checked=false;

        if ($(this).is(':checked')) {
            $("#id_statusUpdate").val($("#inactivoInventarioUpdate").val());
            $("#activoInventarioUpdate").checked=false;
            }

           
        
    });
    $("#formUpdateInventario").on('submit',function(event){
//      console.log("formUpdateInventario");

        event.preventDefault();

        var data = $(this).serialize();

        $.ajax({

            url:route+'admin/api/inventario/actualizar',

            type:'POST',

            dataType:'JSON',

            data:data,

            beforeSend:function(){

            },

            success:function(response){

                if (response.status == 'success') {

                    tbListInventario.ajax.reload();

                    $("#modalUpdateInventario").modal('hide');

                }else{

                    alert('Ocurrio un error');

                }

            }

        });//termina ajax

    });    
/***********************************************/
    
/****************************************Incidencia*********************************************************************/    
   
var tbListIncidencia = $("#tbListIncidencia").DataTable({ 


        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/incidencia/lista',

            dataSrc:'data'

        },

        columns:[

            {data:'id_item'},

            {data:'detalle'},

            {data:'cantidad'},
            
            {data:'fecha_alta'}/*,


             {defaultContent:`

                <div class="btn-group btn-group-sm" role="group" aria-label="Basic example">

                  <button type="button" class="btn btn-success" id="btnModalUpdateIncidencia"><i class="fas fa-edit"></i></button>

                  </div>

                `

            }*/ 

        ]
        

    });

    $( "#formAddIncidencia" ).validate( {

        rules: {
            
            id_item:'required',

            detalle:'required',

            cantidad:'required'

        },

        messages: {

            id_item:'Campo Requerido',

            detalle:'Campo Requerido',

            cantidad:'Campo Requerido'

        },

        errorElement: "em",

        errorPlacement: function ( error, element ) {

            error.addClass( "invalid-feedback" );

            if ( element.prop( "type" ) === "checkbox" ) {

                error.insertAfter( element.parent( "label" ) );

            } else {

                error.insertAfter( element );

            }

        },

        highlight: function ( element, errorClass, validClass ) {

            $( element ).addClass( "is-invalid" ).removeClass( "is-valid" );

        },

        unhighlight: function (element, errorClass, validClass) {

            $( element ).addClass( "is-valid" ).removeClass( "is-invalid" );

        },

        submitHandler: function () {
            /*alert('Entra funcion ');*/

            var data = $("#formAddIncidencia").serialize();

            $.ajax({

                url:route+'admin/api/incidencia/agregar',

                type:'POST',

                dataType:'JSON',

                data:data,

                beforeSend:function(){

                },

                success:function(response){

                    console.log(response);

                    if (response.status == 'success') {

                        tbListIncidencia.ajax.reload();

                        $("#formAddIncidencia")[0].reset();

                        $("#modalAddIncidencia").modal('hide');

                    }else{

                        alert('Ocurrio un error');

                    }

                }

            });//termina ajax

        }

    } );



    $(document).on('click','#btnModalIncidencia',function(){
        var tr = $(this).parent().parent().parent('tr');

        data = tbListIncidencia.row(tr).data();
        

        modalIncidenciaLoad(data);
        

    });
    $(document).on('click','#btnModalUpdateIncidencia',function(){
        //alert('entra btnModalUpdateIncidencia');

        var tr = $(this).parent().parent().parent('tr');

        data = tbListIncidencia.row(tr).data();

        modalIncidenciaLoad(data);

    });
    $("#formUpdateIncidencia").on('submit',function(event){

        event.preventDefault();

        var data = $(this).serialize();

        $.ajax({

            url:route+'admin/api/incidencia/actualizar',

            type:'POST',

            dataType:'JSON',

            data:data,

            beforeSend:function(){

            },

            success:function(response){

                if (response.status == 'success') {

                    tbListIncidencia.ajax.reload();

                    $("#modalUpdateIncidencia").modal('hide');

                }else{

                    alert('Ocurrio un error');

                }

            }

        });//termina ajax

    });
    
//////////////////////////////////////////////////////////Ingredientes///////////////////////////////////
    
   
var tbListIngredientes = $("#tbListIngredientes").DataTable({ 


        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/ingrediente/lista',

            dataSrc:'data'

        },

        columns:[

            {data:'producto'},

            {data:'material'},

            {data:'cantidad'},
            
            {data:'activo'}/*,


             {defaultContent:`

                <div class="btn-group btn-group-sm" role="group" aria-label="Basic example">

                  <button type="button" class="btn btn-success" id="btnModalUpdateIncidencia"><i class="fas fa-edit"></i></button>

                  </div>

                `

            }*/ 

        ]
        

    });

    $( "#formAddIngredientes" ).validate( {

        rules: {
            
            id_item:'required',

            id_producto:'required',

            cantidad:'required'

        },

        messages: {

            id_item:'Campo Requerido',

            id_producto:'Campo Requerido',

            cantidad:'Campo Requerido'

        },

        errorElement: "em",

        errorPlacement: function ( error, element ) {

            error.addClass( "invalid-feedback" );

            if ( element.prop( "type" ) === "checkbox" ) {

                error.insertAfter( element.parent( "label" ) );

            } else {

                error.insertAfter( element );

            }

        },

        highlight: function ( element, errorClass, validClass ) {

            $( element ).addClass( "is-invalid" ).removeClass( "is-valid" );

        },

        unhighlight: function (element, errorClass, validClass) {

            $( element ).addClass( "is-valid" ).removeClass( "is-invalid" );

        },

        submitHandler: function () {
            /*alert('Entra funcion ');*/

            var data = $("#formAddIngredientes").serialize();

            $.ajax({

                url:route+'admin/api/ingrediente/agregar',

                type:'POST',

                dataType:'JSON',

                data:data,

                beforeSend:function(){

                },

                success:function(response){

                    console.log(response);

                    if (response.status == 'success') {

                        tbListIngredientes.ajax.reload();

                        $("#formAddIngredientes")[0].reset();

                        $("#modalAddIngredientes").modal('hide');

                    }else{

                        alert('Ocurrio un error');

                    }

                }

            });//termina ajax

        }

    } );



    $(document).on('click','#btnModalIngredientes',function(){
        var tr = $(this).parent().parent().parent('tr');

        data = tbListIngredientes.row(tr).data();
        

        modalIngredientesLoad(data);
        

    });
    $(document).on('click','#btnModalUpdateIngredientes',function(){
        var tr = $(this).parent().parent().parent('tr');

        data = tbListIngredientes.row(tr).data();

        modalIngredientesLoad(data);

    });
    $("#formUpdateIngredientes").on('submit',function(event){

        event.preventDefault();

        var data = $(this).serialize();

        $.ajax({

            url:route+'admin/api/ingrediente/actualizar',

            type:'POST',

            dataType:'JSON',

            data:data,

            beforeSend:function(){

            },

            success:function(response){

                if (response.status == 'success') {

                    tbListIngredientes.ajax.reload();

                    $("#modalUpdateIngredientes").modal('hide');

                }else{

                    alert('Ocurrio un error');

                }

            }

        });//termina ajax

    });
    
    
    
    /////////////////////////Detalle ingredientees producto 
    /*
    var tbListIngredientesProd = $("#tbListIngredientesProd").DataTable({ 
        
        
        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/ingrediente/detalle',

            dataSrc:'data'

        },

        columns:[

            {data:'material'},

            {data:'cantidad'},

            {data:'activo'},

            {defaultContent:`

                <div class="btn-group" role="group" aria-label="Basic example">

                    <button class="btn btn-danger btn-sm" id="btnDropDetalleProd"><span class="fa fa-trash-alt"></span></button>

                </div>

            `}

        ]
        

    });*/

    $("#dniDropDetalleProducto").on('click',function(){

        var ipProd = $("#dniDropDetalleProducto").val();

        $.ajax({

            url:route+'admin/api/ingrediente/eliminar',
            url:route+'admin/api/ingrediente/eliminar',

            type:'POST',

            dataType:'JSON',

            data:{idProd:ipProd},

            beforeSend:function(){

                msgbox('loading');

            },

            success:function(response){

                console.log(response);

                if (response.status == 'success') {

                    tbListIngredientesProd.ajax.reload();

                    msgbox('success','Compra eliminada exitosamente');

                }else{

                    msgbox('error','Ocurrio un error inesperado intentalo nuevamente si el problema persiste contacte a su Administrador');

                }

            }

        });//termina ajax

    });
    
    $("#dnaddIngredientes").on('click',function(){

        var ipProd = $("#dnaddIngredientes").val();

        $.ajax({

            url:route+'admin/api/ingrediente/agregar',

            type:'POST',

            dataType:'JSON',

            data:{idProd:ipProd},

            beforeSend:function(){

                msgbox('loading');

            },

            success:function(response){

                console.log(response);

                if (response.status == 'success') {

                    tbListIngredientesProd.ajax.reload();

                    msgbox('success','Compra eliminada exitosamente');

                }else{

                    msgbox('error','Ocurrio un error inesperado intentalo nuevamente si el problema persiste contacte a su Administrador');

                }

            }

        });//termina ajax

    });
    

       $( "#formAddIngredienteProd" ).validate( {

        rules: {
            
            selectArticulos:'required',

            cantidadElemento:'required'

        },

        messages: {

            selectArticulos:'Campo Requerido',

            cantidadElemento:'Campo Requerido'

        },

        errorElement: "em",

        errorPlacement: function ( error, element ) {

            error.addClass( "invalid-feedback" );

            if ( element.prop( "type" ) === "checkbox" ) {

                error.insertAfter( element.parent( "label" ) );

            } else {

                error.insertAfter( element );

            }

        },

        highlight: function ( element, errorClass, validClass ) {

            $( element ).addClass( "is-invalid" ).removeClass( "is-valid" );

        },

        unhighlight: function (element, errorClass, validClass) {

            $( element ).addClass( "is-valid" ).removeClass( "is-invalid" );

        },

        submitHandler: function () {
            var datos = $("#formAddIngredienteProd").serialize();
            var id_prod = $("#id_prod").val();
            var selectArticulos = $('#selectArticulos').val();
            var cantidad = $("#cantidadElemento").val();
            var redirecciona=$("#redirect").val();
            var element ={id_producto: id_prod, id_item: selectArticulos, cantidad: cantidad};
            $.ajax({

                url:route+'admin/api/ingrediente/agregar',

                type:'POST',

                dataType:'JSON',

                data:datos,
                //data:data,

                beforeSend:function(){

                },

                success:function(response){
                    //alert(response);
                    

                    console.log(response);

                    if (response.status == 'success') {
                        alert('Elimino');

                        $("#formAddIngredienteProd")[0].reset();
                        
                        window.location.href = redirecciona.redirect;
                        
                    }else{

                        alert('Ocurrio un error');

                    }
                    window.location.reload(); 

                }

            });//termina ajax

        }

    } );
    
    
           $( "#formdropDetalleProd" ).validate( {

            submitHandler: function () {
            //alert('entra formdropDetalleProd');
            var datos = $("#formdropDetalleProd").serialize();
            var id_prod = $("#id_prodDrop").val();
            var id_item = $("#id_itemDrop").val();
            var redirecciona=$("#redirectDrop").val();

            $.ajax({

                url:route+'admin/api/ingrediente/eliminar',

                type:'POST',

                dataType:'JSON',

                data:datos,
                //data:data,

                beforeSend:function(){

                },

                success:function(response){

                    console.log(response);

                    if (response.status == 'success') {
                        alert('Guardo');

                        $("#formdropDetalleProd")[0].reset();
                        window.location.href = redirecciona.redirect;

                    }else{

                        alert('Ocurrio un error');

                    }
                    window.location.reload(); 

                }

            });//termina ajax

        }

    } );
/*ADG 0.0.1 finaliza*/

} // End init



// cargar datos



function modalClientSpecifProduct(data){

    console.log(data);

}

function modalProductUpdate(data,elem){

    $("#dniUpdate").val(data.id_producto);

    $("#nameProductUpdate").val(data.nombre);

    $("#modelProductUpdate").val(data.modelo);

    $("#priceProductUpdate").val(data.precio);

    $("#almacenProductUpdate").val(data.almacen);

    $("#descriptionProductUpdate").val(data.descripcion);

    $("#publicateProductUpdate").val(data.publicar);

    $("#modalEditProduct").modal('show');

    $("#btnUpdateProduct").attr('disabled',true);

    var pictures = data.imagenes.split(',');

    var idPicture = data.id_imagenes.split(',');

    var element = '';

    for (var i = 0; i < pictures.length; i++) {

        element += `

            <div class="col-6 col-sm-4 relative">

                <img src="${route+'assets/img/modelos/'+pictures[i]}" class="thumbnail" data-id="${idPicture[i]}" data-img="${pictures[i]}">

                <i class="fas fa-window-close fa-2x text-danger" id="dropImage"></i>

            </div>

        `;

    }

    $("#imgUpdate").html(element);

}

// Actualizar pago a pagado o no pagado

function updateStatusPay(data){



}

// cargar modal userI Update

function modalUserLoad(data){

    $("#inpDniUser").val(data.id_user);

    $("#typeUserUpdate").val(data.tipo_usuario);

    $("#nameUserUpdate").val(data.nombre);

    $("#firstNameUpdate").val(data.apellido_pat);

    $("#lastNameUpdate").val(data.apellido_mat);

    $("#phoneUserUpdate").val(data.telefono);

    $("#emailUserUpdate").val(data.email);

    $("#passUserUpdate").val(data.contraseña);

    $("#modalUpdateUser").modal('show');

}

/*ADG0.0.1 Inicia cambio */
/****************Unidad Medida**************************/
function modalUnidadMedidaLoad(data){
    
    $("#id_umdUpdate").val(data.id_udm);
    
    $("#descripcionUpdate").val(data.descripcion);

    $("#claveUpdate").val(data.clave);
    
    $("#statusActivoUDMUpdate").val(data.activo);
    
    
    
    

    
     if (data.activo==1){
          document.getElementById("activoUDMUpdate").checked = true;
           
          
          }
      else {
          document.getElementById("inactivoUDMUpdate").checked = true;
          
      }
    

    $("#modalUpdateUnidadMedida").modal('show');

}
/**************** Inventario**************************/
  function modalInventarioLoad(data){
//  console.log("modalInventarioLoad");
      
    $("#id_itemUpdate").val(data.id_item);
      
    $("#descripcionUpdate").val(data.descripcion);

    $("#id_udmUpdate").val(data.id_udm);
      
      $("#udmUpdate").val(data.udm);

    $("#cantidad_fisicaUpdate").val(data.cantidad_fisica);
      
       $("#IngredienteUpdate").val(data.ingrediente);
      

    $("#maximoUpdate").val(data.maximo);

    $("#minimoUpdate").val(data.minimo);
      
      $("#id_statusUpdate").val(data.status);
      
      
      if (data.status==1){
          document.getElementById("activoInventarioUpdate").checked = true;
           
          
          }
      else {
          document.getElementById("inactivoInventarioUpdate").checked = true;
          
      }

    
      
      
      
    $("#modalUpdateInventario").modal('show');

}
/**************** Incidencia**************************/
  function modalIncidenciaLoad(data){

    $("#id_itemUpdate").val(data.id_item);

    $("#detalleUpdate").val(data.detalle);

    $("#cantidadUpdate").val(data.cantidad);

    $("#fecha_altaUpdate").val(data.fecha_alta);

    $("#modalUpdateIncidencia").modal('show');

}
/**************** Ingredientes**************************/
  function modalIngredientesLoad(data){
    
    $("#id_itemUpdate").val(data.id_item);

    $("#id_productoUpdate").val(data.detalle);

    $("#cantidadUpdate").val(data.cantidad);
    
    $("#activoUpdateUpdate").val(data.activo);
      
    $("#modalUpdateIngredientes").modal('show');

}

 function modalIngredientesProd(data){
    
    $("#id_productoIngre").val(data.id_producto);
      
    $("#modalAddIngredienteProd").modal('show');

}
/**************** Expira**************************/
var tbListExpira = $("#tbExpira").DataTable({

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/expirar',

            dataSrc:'data'

        },

        columns:[

            {data:'numeroOrden'},

            {data:'nombreCliente'},

            {data:'telefonoCliente'},

            {data:'modelo'},

            {data:'fechaCaptura'},

            {data:'cantidad'},
            
            {data:'almacen'},

            {data:'precio'},

            {defaultContent:`

                <div class="btn-group" role="group" aria-label="Basic example">

                    

                    <button class="btn btn-danger btn-sm" id="btnUpdatePedido"><span class="fa fa-trash-alt"></span></button>

                </div>


            `}

        ]

    });
/////////////////////////////////////////////////////Detalles Producto
var tbDetalleProd = $("#tbDetalleProd").DataTable({

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/ingrediente/detalle',

            data:{id_prod:$("#id_prod").val()},
            
            dataSrc:'data'

        },

        columns:[
            
            {data:'id_producto'},
            
            {data:'id_item'},

            {data:'material'},

            {data:'cantidad'},
            
            {defaultContent:`

                <div class="btn-group" role="group" aria-label="Basic example">

                    

                    <button class="btn btn-danger btn-sm" id="dropDetalleProd"><span class="fa fa-trash-alt"></span></button>

                </div>


            `}

        ]

    });

/*$(document).ready (function() {
    $.ajax({
        url: route+'admin/api/ingrediente/detalle',
        success : function(data) {
            var id_prod=$("#id_prod").val();
            var o = JSON.parse(data);//A la variable le asigno el json decodificado
            $('#tbDetalleProd').dataTable( {
                data : o,
                columns: [
                    {"data" : "id_producto"}          
                ],
            });
        }       
    });
});
    */






$(document).on('click','#btnUpdatePedido',function(){

        var tr = $(this).parents().parents().parents('tr');

        var data = tbListExpira.row(tr).data();

        $("#inCancel").val(data.numeroOrden);

        $("#nameClientUpdate").text(data.nombreCliente);

        $("#confirmUpdateExpirar").modal('show');

    });

// Cancela pedido

    $("#btnCancelPedido").on('click',function(){

        var noOrden = $("#inCancel").val();

        $.ajax({

            url:route+'admin/api/pedido/cancelar',

            type:'POST',

            dataType:'JSON',

            data:{orden:noOrden},
            

            beforeSend:function(){

                msgbox('loading');

            },

            success:function(response){
                
                console.log(response);
                
                if (response.status == 'success') {
                    console.log(response);

                    tbExpira.ajax.reload();

                    msgbox('success','Pedido cancelado exitosamente');

                }else{

                    msgbox('error','Ocurrio un error inesperado intentalo nuevamente si el problema persiste contacte a su Administrador');

                }

            }

        });//termina ajax

    });


$(document).on('click','#dropDetalleProd',function(){
    //alert('dropDetalleProd');
        var tr = $(this).parents().parents().parents('tr');

        var dat = tbDetalleProd.row(tr).data();
    //alert(dat.material);
        $("#idProdDrop").val(dat.id_producto);

        $("#idItemDrop").val(dat.id_item); 
    
        $("#nameIngredienteDrop").val(dat.material); 
        

        $("#confirmDropDetalleProd").modal('show');

    });

// Borra ingrediente

    $("#btnDetallePrdoDrop").on('click',function(){
        
            var idprod= $("#idProdDrop").val();
            var idItem=$("#idProdDrop").val();
            //var datos = {id_producto: idprod, id_item: idItem};
        var datos = $("#formDropDetalleProducto").serialize();

        $.ajax({

            url:route+'admin/api/ingrediente/eliminar',

            type:'POST',

            dataType:'JSON',

            data:datos,
            

            beforeSend:function(){

                msgbox('loading');

            },

            success:function(response){
                
                console.log(response);
                
                if (response.status == 'success') {
                    console.log(response);

                    

                    msgbox('success','Se Borro el ingrediente');

                }else{

                    msgbox('error','Ocurrio un error inesperado intentalo nuevamente si el problema persiste contacte a su Administrador');

                }

            }

        });//termina ajax

    });



var tbMaterialFull = $("#tbMaterialFull").DataTable({

        "destroy":true,

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/material/full-detalle',

            dataSrc:'data'

        },

        columns:[

            {data: 'producto'},

            {data: 'cantidad'},

            {data: 'material'},

            {data: 'sumacantidad'}

        ]

    });
var tbMaterialFull = $("#tbMaterialPagado").DataTable({
    "pageLength": 100,

        "destroy":true,

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/material/pagado',

            dataSrc:'data'

        },

        columns:[

            {data: 'producto'},

            {data: 'cantidad'},

            {data: 'material'},

            {data: 'sumacantidad'}

        ]

    });
var tbMaterialFull = $("#tbMaterialPagado_H1").DataTable({
    "pageLength": 100,

        "destroy":true,

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/material/pagado/h1',

            dataSrc:'data'

        },

        columns:[

            {data: 'producto'},

            {data: 'cantidad'},

            {data: 'material'},

            {data: 'sumacantidad'}

        ]

    });
var tbMaterialFull = $("#tbMaterialPagado_H2").DataTable({
    "pageLength": 100,

        "destroy":true,

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/material/pagado/h2',

            dataSrc:'data'

        },

        columns:[

            {data: 'producto'},

            {data: 'cantidad'},

            {data: 'material'},

            {data: 'sumacantidad'}

        ]

    });
var tbMaterialFull = $("#tbMaterialPagado_H3").DataTable({
    "pageLength": 100,

        "destroy":true,

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/material/pagado/h3',

            dataSrc:'data'

        },

        columns:[

            {data: 'producto'},

            {data: 'cantidad'},

            {data: 'material'},

            {data: 'sumacantidad'}

        ]

    });
    

/*$(document).ready(function() {
    
    
    $.ajax({
        url: route+'admin/api/entregados',
        dataType: 'json',
        contentType: "application/json; charset=utf-8",
        method: "GET",
        success: function(data) {
            var nombre = [];
            var stock = [];
            var color = ['rgba(255, 99, 132, 0.2)', 'rgba(54, 162, 235, 0.2)', 'rgba(255, 206, 86, 0.2)', 'rgba(75, 192, 192, 0.2)', 'rgba(153, 102, 255, 0.2)', 'rgba(255, 159, 64, 0.2)'];
            var bordercolor = ['rgba(255,99,132,1)', 'rgba(54, 162, 235, 1)', 'rgba(255, 206, 86, 1)', 'rgba(75, 192, 192, 1)', 'rgba(153, 102, 255, 1)', 'rgba(255, 159, 64, 1)'];
            console.log(data);
 
            for (var i in data) {
                nombre.push(data[i].nombre);
                stock.push(data[i].stock);
            }
 
            var chartdata = {
                labels: nombre,
                datasets: [{
                    label: nombre,
                    backgroundColor: color,
                    borderColor: color,
                    borderWidth: 2,
                    hoverBackgroundColor: color,
                    hoverBorderColor: bordercolor,
                    data: stock
                }]
            };
 
            var mostrar = $("#miGrafico");
 
            var grafico = new Chart(mostrar, {
                type: 'doughnut',
                data: chartdata,
                options: {
                    responsive: true,
                    scales: {
                        yAxes: [{
                            ticks: {
                                beginAtZero: true
                            }
                        }]
                    }
                }
            });
        },
        error: function(data) {
            console.log(data);
        }
    });
});*/


var tbistProdEntregados = $("#tbProdEntregados").DataTable({

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/entregados',

            
            
            dataSrc:'data'

        },

        columns:[
            
            {data:'nombre'},
            
            {data:'stock'}

        ]

    });

var tbistProdEntregadosh1 = $("#tbProdEntregadosh1").DataTable({

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/entregados/h1',

            
            
            dataSrc:'data'

        },

        columns:[
            
            {data:'nombre'},
            
            {data:'stock'}

        ]

    });
var tbistProdEntregadosh2 = $("#tbProdEntregadosh2").DataTable({

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/entregados/h2',

            
            
            dataSrc:'data'

        },

        columns:[
            
            {data:'nombre'},
            
            {data:'stock'}

        ]

    });

var tbistProdEntregadosh3 = $("#tbProdEntregadosh3").DataTable({

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            url:route+'admin/api/entregados/h3',

            
            
            dataSrc:'data'

        },

        columns:[
            
            {data:'nombre'},
            
            {data:'stock'}

        ]

    });


/*ADG0.0.1 Finaliza Cambio*/

 
    
    

jQuery(init);

/* ============================================================
   SISTEMA DE MÓDULOS SPA — admin.js
   ─────────────────────────────────────────────────────────────
   admin.js contiene DataTables que se inicializan DENTRO de
   init().  Cuando admin-nav.js inyecta contenido por AJAX para
   páginas sin extraJS (incompleto, inventario, usuarios, etc.),
   las DataTables deben re-inicializarse.

   admin_spa_reinit():
     1. Destruye las instancias DataTable que el DOM ya no necesita
        (el `<table>` fue reemplazado por AJAX).
     2. Vuelve a llamar init() para inicializar las que ahora sí
        existen.
   Se registra con AdminModules para que admin-nav.js lo llame
   automáticamente tras cada navegación AJAX.

   NOTA: init() también re-enlaza sus $(document).on() handlers.
   Eso no es un problema práctico porque esos handlers usan IDs
   únicos que sólo existen en UNA página a la vez — un clic
   en #btnDropBuyIncompleted sólo puede ocurrir cuando la página
   incompleto está visible, momento en el que solo hay UNA
   instancia del handler activa.
   ============================================================ */

var _adminSpaInitialized = false;   // true tras el primer jQuery(init)

function admin_spa_reinit() {

    if (!_adminSpaInitialized) {
        // Todavía no ha corrido init() — jQuery(init) lo manejará
        _adminSpaInitialized = true;
        return;
    }

    // Destruir DataTables cuyo <table> fue reemplazado por AJAX
    var _tables = [
        '#tbPayIncompleted', '#tbListUsers',
        '#tbListUnidadMedida', '#tbListInventario',
        '#tbListIncidencia', '#tbListIngredientes',
        '#tbListIngredientesProd', '#tbExpira', '#tbDetalleProd'
    ];
    _tables.forEach(function (sel) {
        if ($.fn.dataTable.isDataTable(sel)) {
            try { $(sel).DataTable().destroy(); } catch (e) {}
        }
    });

    // Re-llamar init() para re-inicializar las tablas que ahora existen
    try { init(); } catch(e) { console.error('[AdminModules] admin_spa_reinit error:', e); }
}

/* Marcar como inicializado justo después de que jQuery(init) corra */
$(document).ready(function () { _adminSpaInitialized = true; });

/* ── Registro en el sistema de módulos SPA ─────────────────── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_core', admin_spa_reinit);
