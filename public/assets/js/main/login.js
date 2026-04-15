var route = $("#route").val();
function init(){
// Login administrador marias de chocolate
	$("#formLoginAdmin").validate({
			rules:{
				mailAdmin:{
					required: true,
					email: true
				},
				passwordAdmin:{
					required: true,
					minlength: 5,

				}
			},
			messages:{
				mailAdmin:{
					required:"Ingrese su correo electronico",
					email:"Correo no valido"
				},
				passwordAdmin:{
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
				$( element ).addClass( "is-invalid" ).removeClass( "is-valid" );
				$(element).parent('div.mb-3').css('margin-bottom','0px !important');							
			},
			unhighlight: function (element, errorClass, validClass) {
				$( element ).addClass( "is-valid" ).removeClass( "is-invalid" );				
				$(element).parent('div.mb-3').css('margin-bottom','1rem !important');
			},
			submitHandler: function () {				
				$.ajax({
					url:route+'home/access',
					type:'POST',
					dataType:'JSON',
					data:$("#formLoginAdmin").serialize(),
					beforeSend:function(){
						$("#btnSignIn").prepend('<i class="fas fa-spinner fa-pulse"></i> ').prop('disabled',true);
					},
					success:function(response){
						$(".fa-spinner").remove();
						$("#btnSignIn").prop('disabled',false);
						if (response == 'empty') {
							alert('usuario no registrado');
						}else if(response.type == 'Administrador'){
							window.location.href=route+'admin';
						}else if (response.type == 'Estandar') {
							alert('cuenta estandar estamos trabajando en ello');
						}else if (response.type == 'Chofer') {
							alert('usuario no registrado');
						}else{
							alert('ocurrio un error');
						}
					}
				});//termina ajax
			}
		});
// fin login marias
}
$(init);