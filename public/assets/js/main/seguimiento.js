var route = $('#route').val();
function init(){
	$('.appendSearch').on('click',function(event){
		//event.preventDefault();
		var orden = $('#numOrden').val();		
		if (orden) {
			$('.text-danger').remove();			
			if (orden.length >=7 ) {
				$("#numOrden").removeClass('is-invalid');
				$.ajax({
					url:route+'fontend/customer/products/verificarSeguimiento',
					type:'POST',
					dataType:'JSON',
					data:{'dni':orden},
					success:function(response){
						if (response == 'success') {
							window.location.href= route+'fontend/customer/home/seguimientoEnvio/';
						}else if(response == 'warning'){
							$("#warningMsg").show('fas');
						}
						else{
							$("#emptyMsg").show('fast');
						}
					},
					error:function(){
						$("#errorMsg").show('fast');
					}
				})
			}else{
				$("#numOrden").addClass('is-invalid').focus();
				$('#numOrden').parent().after('<p class="text-danger">El valor de entrada debe de ser de 11 caracteres<p>');				
			}
		}else{
			$('.text-danger').remove();
			$("#numOrden").addClass('is-invalid').focus();
			$('#numOrden').parent().after('<p class="text-danger">Numero de orden requerido<p>');			
		}
	});
	$("#signOff").on('click',function(event){
		$.ajax({
			url:route+'fontend/customer/products/signOff',
			type:'POST',
			dataType:'JSON',
			data:{},
			success:function(response){
				if (response == 'success') {
					window.location.href = route+'fontend/customer/home';
				}else{
					alert('ocurrio un error intentalo de nuevo');
				}
			}
		})
	});
	// Subir baucher
	$("#btnUploadBaucher").click(function(){
		$("#formUploadFile").trigger('submit');
	});
	$("#formUploadFile").submit(function(event){
		event.preventDefault();
		var data = new FormData($("#formUploadFile")[0]);
		$.ajax({
			url:route+'fontend/customer/products/uploadBaucher',
			type:'POST',
			dataType:'JSON',
			data:data,
			cache:false,
			contentType:false,
			processData:false,
			xhr:function(){
				var xhr = new XMLHttpRequest();
				xhr.upload.addEventListener("progress",function(evt){
					if (evt.lengthComputable) {
						porcentComplete = evt.loaded / evt.total;					
						porcentComplete = parseInt(porcentComplete*100);	
						$(".progresoBaucher > .progress > .progress-bar").css('width',porcentComplete+'%');
						$(".progresoBaucher > .progress > .progress-bar").text(porcentComplete+'%');						
					}
				},false);
				return xhr;
			},
			success:function(response){
				//$(".loadingFile").hide();	
				if (response == 'success') {
					$(".container-notification").append('<div class="msg-dialog msg-success"><span class="fas fa-times msg-close"></span><div class="success-icon"></div><div class="msg-content"><div class="msg-title">Exito !</div><div class="msg-body">Baucher cargado con exito.</div></div></div>');
					$('.container-notification').children('.msg-dialog').delay(2000).hide(function(){window.location.reload();});					
				}else if(response == 'error'){
					$('.container-notification').append($(".container-notification").append('<div class="msg-dialog msg-danger"><span class="fas fa-times msg-close"></span><div class="danger-icon"></div><div class="msg-content"><div class="msg-title">Error !</div><div class="msg-body">Ocurrio un error inesperado intetalo de nuevo.</div></div></div>'));
					$('.container-notification').children('.msg-dialog').delay(2000).hide(function(){location.reload();});
				}else{					
					$('.container-notification').append($(".container-notification").append('<div class="msg-dialog msg-warning"><span class="fas fa-times msg-close"></span><div class="warning-icon"></div><div class="msg-content"><div class="msg-title">Advertencia !</div><div class="msg-body">'+response['error']+'</div></div></div>'));
					$('.container-notification').children('.msg-dialog').delay(2000).hide(function(){location.reload();});
				}
			},
			error:function(){				
				//$(".loadingFile").hide();
				$('.container-notification').append($(".container-notification").append('<div class="msg-dialog msg-danger"><span class="fas fa-times msg-close"></span><div class="danger-icon"></div><div class="msg-content"><div class="msg-title">Error !</div><div class="msg-body">Ocurrio un error inesperado.</div></div></div>'));
				$('.container-notification').children('.msg-dialog').delay(2000).hide(function(){location.reload();});
			}
		});
	});
	$('.hide-alert').on('click',function(){
		$(this).parent().hide('fast');
	});
// preview image
	$("#baucherFile").on('change',function(){
		if ($(this).val() == "") {
			$("#imgPreviewBaucher").attr('src',route+'assets/img/various/nopreview.jpg');
		}else{
			var reader = new FileReader();
			reader.readAsDataURL(this.files[0]);		
			reader.onload=function(e){
				$("#imgPreviewBaucher").attr('src',e.target.result);
			}
		}		
	});	
// show baucher
	$("#showBaucher").on('click',function(event){
		event.preventDefault();
		var img = $(this).data('img');
		$("#baucherContent").attr('src',img);
		$('body').css('overflow','hidden');
		$("#imgBaucher").show();
	});
	$("#closeModalImg").on('click',function(){
		$("#imgBaucher").hide();
		$('body').css('overflow','auto');
	});
}
$(init);