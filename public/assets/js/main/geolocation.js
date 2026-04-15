var route = $("#urlRoute").val();
var path_name = window.location;

function initMap(){
	//obtener clases con nombre map
	var elemento = document.getElementsByClassName('map');
	var coor = {lat: 19.057220,lng: -98.174691};

	//probar geolocalizacion HTML5
	if (navigator.geolocation) {	
		navigator.geolocation.getCurrentPosition(function(posicion){
			var pos = {
				lat:posicion.coords.latitude,
				lng:posicion.coords.longitude
			};

		for (var i = 0; i < elemento.length;) {++i;
			var map = new google.maps.Map(document.getElementById('map_'+i),{
				center: coor,
				zoom:17,
				mapTypeId: 'roadmap'
			});
			var marker = new google.maps.Marker({position:pos,map:map,draggable:true});
			google.maps.event.addListener(marker,'dragend',function(event){
				var corPos = {
					lat: this.getPosition().lat(),
					lng: this.getPosition().lng()
				};
				getDistance(corPos,coor);
				$('.ubicacion').val(corPos['lat']+','+corPos['lng']);
			});
			map.setCenter(pos);
		}
		//obtener lista de ubicaciones
		$('input.direccionCliente').each(function(event){						
			$(this).focus(function(){
				var ID = event+1;
				var map = new google.maps.Map(document.getElementById('map_'+ID),{
					center: pos,
					zoom:17,
					mapTypeId: 'roadmap'
				});
				var markers = new google.maps.Marker({position:pos,map:map,draggable:true});
				marker.setMap(null);
				var input = document.getElementById('direccionCliente_'+ID);
				var searchBox = new google.maps.places.SearchBox(input);				
					map.addListener('bounds_changed',function(){
						searchBox.setBounds(map.getBounds());
					});
					var markers = [];
					searchBox.addListener('places_changed',function(){
						var places = searchBox.getPlaces();
						if (places.length == 0) {
							return;
						}
						markers.forEach(function(marker){
							marker.setMap(null)
						});						
						//ciclo para obtener icono, nombre y localización,
						var bounds = new google.maps.LatLngBounds();
						places.forEach(function(place){
							if (!place.geometry) {
								console.log("Returned place contains no geometry");
								return;
							}				
							// Create a marker for each place.
				            markers.push(new google.maps.Marker({
				              map: map,
				              //icon: icon,
				              title: place.name,
				              position: place.geometry.location,
				              draggable:true
				            }));
				            google.maps.event.addListener(markers[0],'dragend',function(event){
				            	var location = {
				            		lat: this.getPosition().lat(),
				            		lng: this.getPosition().lng()
				            	};
				            	getDistance(location,coor);
				            });
				            var location = {
			            		lat: place.geometry.location.lat(),
			            		lng: place.geometry.location.lng()
			            	};	
			            	$('.ubicacion').val(location['lat']+','+location['lng']);		            				            
				            if (place.geometry.viewport) {
				            	// Only geocodes have viewport.				            					            	
				            	bounds.union(place.geometry.viewport);
				            	//var res = place.geometry.viewport.getSouthWest().lat();						            	
				            	getDistance(location,coor);

				            }else{				            	
				            	bounds.extend(place.geometry.location);	            	
				            	getDistance(location,coor);
				            }
						})//fin place forEach
						map.fitBounds(bounds);
					});//fin places_changed	
					
			})
		});	
		//otener distancia
		getDistance(pos,coor);
		$('.ubicacion').val(pos['lat']+','+pos['lng']);
		},function(){
			$("#erroGeolocalizacion").modal('show');
			$('.ubicacion').val(coor['lat']+','+coor['lng']);
			getDistance(coor,coor);
			for(var j = 0; j < elemento.length;){++j;
				var map = new google.maps.Map(document.getElementById('map_'+j),{
					center: coor,
					zoom:17
				});
				var marker = new google.maps.Marker({position:coor,map:map,draggable:true});
				google.maps.event.addListener(marker,'dragend',function(event){
				var corPos = {
					lat: this.getPosition().lat(),
					lng: this.getPosition().lng()
				};
					getDistance(corPos,coor);
					$('.ubicacion').val(corPos['lat']+','+corPos['lng']);
				});
			}
			$('input.direccionCliente').each(function(event){						
				$(this).focus(function(){
					var ID = event+1;
					var map = new google.maps.Map(document.getElementById('map_'+ID),{
						center: coor,
						zoom:17,
						mapTypeId: 'roadmap'
					});
					var markers = new google.maps.Marker({position:coor,map:map,draggable:true});
					var input = document.getElementById('direccionCliente_'+ID);
					var searchBox = new google.maps.places.SearchBox(input);				
						map.addListener('bounds_changed',function(){
							searchBox.setBounds(map.getBounds());
						});
						var markers = [];
						searchBox.addListener('places_changed',function(){
							var places = searchBox.getPlaces();
							if (places.length == 0) {
								return;
							}
							markers.forEach(function(marker){
								marker.setMap(null)
							});						
							//cicloc para obtener icono, nombre y localización,
							var bounds = new google.maps.LatLngBounds();
							places.forEach(function(place){
								if (!place.geometry) {
									console.log("Returned place contains no geometry");
									return;
								}				
								// Create a marker for each place.
					            markers.push(new google.maps.Marker({
					              map: map,
					              //icon: icon,
					              title: place.name,
					              position: place.geometry.location,
					              draggable:true
					            }));
					            google.maps.event.addListener(markers[0],'dragend',function(event){
					            	var location = {
					            		lat: this.getPosition().lat(),
					            		lng: this.getPosition().lng()
					            	};
					            	getDistance(location,coor);
					            });
					            var location = {
				            		lat: place.geometry.location.lat(),
				            		lng: place.geometry.location.lng()
				            	};	
				            	$('.ubicacion').val(location['lat']+','+location['lng']);		            				            
					            if (place.geometry.viewport) {
					            	// Only geocodes have viewport.				            					            	
					            	bounds.union(place.geometry.viewport);
					            	//var res = place.geometry.viewport.getSouthWest().lat();						            	
					            	getDistance(location,coor);

					            }else{				            	
					            	bounds.extend(place.geometry.location);	            	
					            	getDistance(location,coor);
					            }
							})//fin place forEach
							map.fitBounds(bounds);
						});//fin places_changed	
						
				})
			});	
		});
	}else{
		alert('geolocalizacion no soportada');		
	}	
}

function initMap2(){
	var coor = {lat: 19.057220,lng: -98.174691};	
	var map = new google.maps.Map(document.getElementById('map2'),{
		center: coor,
		zoom: 16
	});	
	var markers = new google.maps.Marker({
		position: coor,
		map:map,
		title:'Marias de chocolate'
	});
	if (navigator.geolocation) {
		navigator.geolocation.getCurrentPosition(function(posicion){
			var pos = {
				lat:posicion.coords.latitude,
				lng:posicion.coords.longitude
			};
			
			var markers = new google.maps.Marker({
				position: pos,
				map: map,
				draggable: true
			});			
			map.setCenter(pos);
			google.maps.event.addListener(markers,'dragend',function(event){
				var corPos = {
					lat: this.getPosition().lat(),
					lng: this.getPosition().lng()
				};				
				$('#ubicacion2').val(corPos['lat']);
				getDistance(corPos,coor);
			});
		},function(){
			//||		23alert('error de geolocalizacion');
		})
	}else{
		alert('geolocalizacion no soportada');
	}
	var input = document.getElementById('direccionCliente');
	var searchBox = new google.maps.places.SearchBox(input);				
	map.addListener('bounds_changed',function(){
		searchBox.setBounds(map.getBounds());
	});
	var markers = [];
	var increment = 0;
	searchBox.addListener('places_changed',function(){
		var places = searchBox.getPlaces();
		if (places.length == 0) {
			return;
		}
		markers.forEach(function(marker){
			marker.setMap(null)
		});						
		//cicloc para obtener icono, nombre y localización,
		var bounds = new google.maps.LatLngBounds();
		places.forEach(function(place,id){
			if (!place.geometry) {
				console.log("Returned place contains no geometry");
				return;
			}				
			// Create a marker for each place.
            markers.push(new google.maps.Marker({
              map: map,
              //icon: icon,
              title: place.name,
              position: place.geometry.location,
              draggable:true
            }));            
            //alert(increment+1);
            google.maps.event.addListener(markers,'dragend',function(event){
            	var location = {
            		lat: this.getPosition().lat(),
            		lng: this.getPosition().lng()
            	};
            	alert(location);
            	//getDistance(location,coor);
            });
            var location = {
        		lat: place.geometry.location.lat(),
        		lng: place.geometry.location.lng()
        	};	
        	$('.ubicacion').val(location['lat']+','+location['lng']);		            				            
            if (place.geometry.viewport) {
            	// Only geocodes have viewport.				            					            	
            	bounds.union(place.geometry.viewport);
            	//var res = place.geometry.viewport.getSouthWest().lat();						            	
            	getDistance(location,coor);

            }else{				            	
            	bounds.extend(place.geometry.location);	            	
            	getDistance(location,coor);
            }
		})//fin place forEach
		map.fitBounds(bounds);
	});//fin places_changed
}

function getDistance(origen,destino){
	var costoGeneral = parseInt($("#costKilometer").val());
	var costoKm = 9;
	// var costoKm = $("#costKilometer").val();	
	// console.log('General :'+costoGeneral+'\n'+'Km: '+costoKm);
	var service = new google.maps.DistanceMatrixService();
	service.getDistanceMatrix({
		origins: [origen],
		destinations: [destino],
		travelMode: 'DRIVING',
		unitSystem: google.maps.UnitSystem.METRIC,

	},function(response,status){
		if (status == 'OK') {
			var distance = response.rows[0].elements[0].distance['text'].split(' ');
			// console.log(parseFloat(distance[0]));
			$('.direccionCliente').val(response.originAddresses);
			if (parseFloat(distance[0]) <= 2 && distance[1] == 'km') {
				$('.cosEnvio').val(costoGeneral.toFixed(2));
			}else if(distance[1] == 'm'){
				$('.cosEnvio').val(costoGeneral.toFixed(2));
			}else{
				var costEnvio = ((parseFloat(distance[0]) - 2)*costoKm)+costoGeneral;
				$('.cosEnvio').val(costEnvio.toFixed(2));				
			}
		}
		console.log(response);
		
	});
}

function init(){		
	if (route+'fontend/customer/home/p2' == path_name) {
		initMap(),initMap2();	
	}
	//traceRoad();
}
jQuery(init)