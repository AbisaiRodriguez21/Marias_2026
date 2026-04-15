var route = $("#route").val();
var path = window.location;
function init(){

	if (path == route+'home/login') {
		$("#loginForm").validate({
			rules:{
				emailUser:{
					required:true,
					email:true
				},
				passUser:{
					required:true,
					minlength:5,

				}
			},
			messages:{
				emailUser:{
					required:"Ingrese su correo electronico",
					email:"Correo no valido"
				},
				passUser:{
					required:"Ingrese su contraseña",
					minlength:"Ingrese un minimo de 5 caractres"
				}
			},
			errorElement:"label",
			errorPlacement: function ( error, element ) {				
				error.addClass("invalid-feedback");
				if ( element.prop( "type" ) === "checkbox" ) {
					error.insertAfter( element.parent( "label" ) );
				} else {
					error.insertAfter( element.parent('div') );
					element.parent('div').css('margin-bottom','0px');
				}
			},
			highlight: function ( element, errorClass, validClass ) {
				$( element ).parents( ".form-group" ).find('input').addClass( "is-invalid" ).removeClass( "is-valid" );
				$(element).parent('div').css('margin-bottom','0px');							
			},
			unhighlight: function (element, errorClass, validClass) {
				$( element ).parents( ".form-group" ).find('input').addClass( "is-valid" ).removeClass( "is-invalid" );				
				$(element).parent('div').css('margin-bottom','1rem');
			},
			submitHandler: function () {				
				$.ajax({
					url:route+'home/access',
					type:'POST',
					dataType:'JSON',
					data:$("#loginForm").serialize(),
					beforeSend:function(){
						
					},
					success:function(response){
						if (response == 'empty') {
							alert('usuario no registrado');
						}else if(response.type == 'Administrador'){
							window.location.href=route+'backend/admin';
						}else if (response.type == 'Estandar') {
							alert('cuenta estandar estamos trabajando en ello');
						}else if (response.type == 'Chofer') {
							alert('cuenta Chofer estamos trabajando en ello');
						}else{
							alert('ocurrio un error');
						}
					}
				});//termina ajax
			}
		});
	}
	// cerra sesion adminitrador
	$("#logout").on('click',function(){
		$.ajax({
			url:route+'home/logoutAdmin',
			type:'POST',
			dataType:'JSON',
			data:{},
			beforeSend:function(){
				
			},
			success:function(response){
				if (response == 'success') {
					window.location.href=route+'home/login';
				}
			}
		})
	});


	//iniciar sesion ruta
	if (path == route+'home/ruta' || path == route+'ruta' || path == route+'home/ruta#') {
		$("#btnLoginRuta").on('click',function(){
			$("#formLoginRuta").submit();
		})
		$("#formLoginRuta").validate({
			rules:{
				userRuta:{
					required:true					
				},
				passRuta:{
					required:true,
					minlength:5,

				}
			},
			messages:{
				userRuta:{
					required:"Ingrese su correo electronico"					
				},
				passRuta:{
					required:"Ingrese su contraseña",
					minlength:"Ingrese un minimo de 5 caractres"
				}
			},
			errorElement:"label",
			errorPlacement: function ( error, element ) {				
				error.addClass("invalid-feedback");
				if ( element.prop( "type" ) === "checkbox" ) {
					error.insertAfter( element.parent( "label" ) );
				} else {
					error.insertAfter( element.parent('div') );
					element.parent('div').css('margin-bottom','0px');
				}
			},
			highlight: function ( element, errorClass, validClass ) {
				$( element ).parents( ".form-group" ).find('input').addClass( "is-invalid" ).removeClass( "is-valid" );
				$(element).parent('div').css('margin-bottom','0px');							
			},
			unhighlight: function (element, errorClass, validClass) {
				$( element ).parents( ".form-group" ).find('input').addClass( "is-valid" ).removeClass( "is-invalid" );				
				$(element).parent('div').css('margin-bottom','1rem');
			},
			submitHandler: function () {
					var user = $('#userRuta').val();
					var pas = $("#passRuta").val();
				$.ajax({
					url:route+'home/access',
					type:'POST',
					dataType:'JSON',
					data:{'mailAdmin':user,'passwordAdmin':pas},
					beforeSend:function(){
						
					},
					success:function(response){
						console.log(response);
						if (response == 'empty') {
							alert('usuario no registrado');
						}else if(response.type == 'Administrador'){
							window.location.href=route+'backend/admin';
						}else if (response.type == 'Estandar') {
							alert('cuenta estandar estamos trabajando en ello');
						}else if (response.type == 'Chofer') {
							window.location.href=route+'fontend/ruta/home';
						}else{
							alert('ocurrio un error');
						}
					}
				});//termina ajax
			}
		});
	}		
	// cerra sesion ruta
	$("#logoutRepartidor").on('click',function(){
		$.ajax({
			url:route+'home/logoutReparto',
			type:'POST',
			dataType:'JSON',
			data:{},
			beforeSend:function(){
				
			},
			success:function(response){
				if (response == 'success') {
					window.location.href=route+'home/ruta';
				}
			}
		})
	});
}
jQuery(init);