
var route = $("#route").val();

var urlClient = $("#patClient").val();

function init() {

    $("#spanUser").on('click', function () {

        $.ajax({

            type: 'POST',

            url: route + 'reparto/api/validar-entrega',

            dataType: 'JSON',

            data: {'numberOrder': $("#txtNoORDEN").text()},

            beforeSend: function () {

                $("#verifProduct").removeClass('fa-times-circle');

                $("#verifProduct").addClass('fa-sync-alt fa-spin');

            },

            success: function (response) {

                $("#verifProduct").removeClass('fa-sync-alt fa-spin');

                if (response.status = 'success') {

                    alert('Producto Verificado exitosamente');

                    $("#verifProduct").addClass('fa-clipboard-check text-success').removeClass('text-danger');

                    $("#textVerific").text('Producto Verificado');

                    $("#textVerific").parent('small').removeClass('text-danger').addClass('text-success');

                } else {

                    $("#verifProduct").addClass('fa-times-circle text-danger');

                }

            }

        })

    });

    // Subir imagen
    $("#pictureEvidencia").on('change', function () {

        if ($(this).val() != '') {
            var formData = new FormData();
            formData.append('evidencia', $(this)[0].files[0]);
            formData.append('numberOrder', $("#txtNoORDEN").text());

            $.ajax({
                url: route + 'reparto/api/subir-evidencia',
                type: 'POST',
                dataType: 'JSON',
                data: formData,
                cache: false,
                contentType: false,
                processData: false,
                beforeSend: function () {
                },
                xhr: function () {
                    var xhr = new window.XMLHttpRequest();
                    xhr.upload.addEventListener("progress", function (evt) {

                        if (evt.lengthComputable) {
                            var porcentComplete = evt.loaded / evt.total;
                            porcentComplete = parseInt(porcentComplete * 100);
                            $("#porgressBar").text(porcentComplete + '%');
                            $("#porgressBar").css('width', porcentComplete + '%');
                        }
                    }, false);
                    return xhr;
                },
                success: function (response) {
                    if (response.status == 'success') {
                        alert("Tu evidencia se ha cargado exitosamente");
                        setTimeout(function () {
                            location.reload();
                        }, 2000);
                    } else if (response.status = 'error') {
                        alert("Ocurrio un error durante la carga intentalo de nuevo");
                    } else {
                        alert(response.error);
                    }
                },
                error: function () {
                    $(".loading").hide();
                }
            });
        } else {
            alert('No ha seleccionado ninguna foto para cargar');
        }
    })

    // cargar datos
    if (urlClient == 'showMapClient') {
        showMap2();
    } else {
        loadRoadMap()
    }
}


function loadRoadMap() {

    var marker, i;
    var markers = [];
    var iconBase = 'https://app.mariasdechocolate.com/chocolates/assets/img/various/';

    var map = new google.maps.Map(document.getElementById('roadMap'), {
        center: {lat: 19.05725, lng: -98.17465},
        zoom: 10,
        gestureHandling: 'cooperative'
    });

    $.ajax({
        url: route + 'reparto/api/ruta/mapa',
        type: 'POST',
        dataType: 'JSON',
        data: {},
        beforeSend: function () {
        },
        success: function (response) {

            var data = response;
            var infoWindow = new google.maps.InfoWindow();

            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(function (position) {

                    var pos = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };

                    marker = new google.maps.Marker({
                        position: pos,
                        icon: iconBase + 'ubicacion.png',
                        map: map,
                        title: 'Tu ubicacion'
                    });
                }, function () {
                });
            } else {
                // Browser doesn't support Geolocation
            }


            for (var i = 0; i < data.length; i++) {
                if (response[i].statusEnvio === '3') {
                    marker = new google.maps.Marker({
                        position: new google.maps.LatLng(data[i].location['lat'], data[i].location['lng']),
                        map: map,
                        icon: iconBase + 'entregado.png'
                    });
                } else {
                    marker = new google.maps.Marker({
                        position: new google.maps.LatLng(data[i].location['lat'], data[i].location['lng']),
                        map: map,
                        icon: iconBase + 'road.png'
                    });
                }


                markers.push(marker);

                //console.log(markers);

                google.maps.event.addListener(marker, 'click', (function (marker, i) {
                    return function () {

                        var dTmp = data[i];
                        var content =
                            `<b>Órden: </b>${dTmp.numeroOrden}<br>` +
                            `<b>Entrega: </b>${dTmp.diaEntrega} ${dTmp.horaEntrega} <br>` +
                            `<b>Cliente: </b>${dTmp.nombreCliente} <br><br>` +
                            `<b>Dirección: </b><br>${dTmp.direccion} <br><br>` +
                            `<b>Caracteristicas del domicilio: </b><br>${dTmp.caracteristicasDomicilio}`;

                        infoWindow.setContent(content);
                        infoWindow.open(map, marker);
                    }
                })(marker, i))

            }//Fin for


            function autoCenter() {
                var bounds = new google.maps.LatLngBounds();
                $.each(markers, function (index, marker) {
                    bounds.extend(marker.position);
                });
                map.fitBounds(bounds);
            }

            autoCenter();

        }//Termina success
    });
}


var datos = [];

function showMap2() {

    var locClient = $("#locationClient").val();

    var corde = locClient.split(',');

    var coord = {lat: 19.05725, lng: -98.17465};

    //var data = [];


    var map = new google.maps.Map(document.getElementById('roadMap2'), {

        center: coord,

        zoom: 10,

        gestureHandling: 'cooperative'

    });

    var marker, i;

    var markers = [];

    var iconBase = 'https://app.mariasdechocolate.com/chocolates/assets/img/various/';


    var infoWindow = new google.maps.InfoWindow();


    if (navigator.geolocation) {

        navigator.geolocation.getCurrentPosition(function (position) {

            var pos = {

                name: 'tu ubicacion',

                lat: position.coords.latitude,

                lng: position.coords.longitude,

                type: 'milocation'

            };

            datos.push(pos);

            datos.push({name: 'Cliente', lat: corde[0], lng: corde[1], type: 'client'});

            for (var i = 0; i < datos.length; i++) {

                if (datos[i].type === 'milocation') {

                    marker = new google.maps.Marker({

                        position: new google.maps.LatLng(datos[i].lat, datos[i].lng),

                        map: map,

                        icon: iconBase + 'ubicacion.png'

                    });

                } else {

                    marker = new google.maps.Marker({

                        position: new google.maps.LatLng(datos[i].lat, datos[i].lng),

                        map: map,

                        icon: iconBase + 'entregado.png'

                    });

                }

                markers.push(marker);

            }

            //funcion centrar marcador

            function autoCenter() {

                var bounds = new google.maps.LatLngBounds();

                $.each(markers, function (index, marker) {

                    bounds.extend(marker.position);

                });

                map.fitBounds(bounds);

            }

            autoCenter();


        }, function () {

            alert('ubicacion bloqueada');

            datos = ['Cliente', corde[0], corde[1], 'client'];

            marker = new google.maps.Marker({

                position: new google.maps.LatLng(datos[1], datos[2]),

                map: map,

                icon: iconBase + 'entregado.png'

            });

            markers.push(marker);

            function autoCenter() {

                var bounds = new google.maps.LatLngBounds();

                $.each(markers, function (index, marker) {

                    bounds.extend(marker.position);

                });

                map.fitBounds(bounds);

            }

            autoCenter();

            //map.setCenter(map);

        });

    } else {

        // Browser doesn't support Geolocation

        // handleLocationError(false, infoWindow, map.getCenter());

    }

}


jQuery(init);