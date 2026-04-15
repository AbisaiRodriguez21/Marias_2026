function init_delivery_full_map() {

    var mariasLocation = {lat: 19.057220, lng: -98.174691};
    var iconBase = route + 'assets/img/various/';


    $.ajax({
       
        url: route + 'admin/api/entregas/mapa-completo',
        type: 'POST',
        dataType: 'JSON',
        data: {},
        beforeSend: function () {
        },
        success: function (response) {

            var data = response.data;
            var infoWindow = new google.maps.InfoWindow();

            var map = new google.maps.Map(document.getElementById('deliveryFullMap'), {
                center: mariasLocation,
                zoom: 12,
                gestureHandling: 'cooperative'
            });

            new google.maps.Marker({
                position: mariasLocation,
                map: map,
                title: 'Tu ubicacion',
                icon: {
                    url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png', // Pin rojo oficial de Google
                    scaledSize: new google.maps.Size(60, 60) 
                }
            });


            for (var i = 0; i < data.length; i++) {

                var marker = null;

                var lat = parseFloat(data[i].geolocalizacion.split(",")[0]);
                var lng = parseFloat(data[i].geolocalizacion.split(",")[1]);

                // Usamos URLs públicas de marcadores de colores de Google
                var iconUrl = (data[i].statusEnvio === '3') 
                    ? 'http://maps.google.com/mapfiles/ms/icons/green-dot.png' // Entregado (Verde)
                    : 'http://maps.google.com/mapfiles/ms/icons/orange-dot.png'; // En ruta (Naranja)

                marker = new google.maps.Marker({
                    position: new google.maps.LatLng(lat, lng),
                    map: map,
                    icon: iconUrl
                });


                google.maps.event.addListener(marker, 'click', (function (marker, i, info) {
                    return function () {

                        var dTmp = info;
                        var content =
                            `<b>Orden: </b>${dTmp.numeroOrden}<br>` +
                            `<b>Entrega: </b>${dTmp.diaEntrega} ${dTmp.horaEntrega} <br>` +
                            `<b>Cliente: </b>${dTmp.nombreCliente} <br><br>` +
                            `<b>Dirección: </b><br>${dTmp.direccion} <br><br>` +
                            `<b>Caracteristicas del domicilio: </b><br>${dTmp.caracteristicasDomicilio}<br><br>` +
                            `<b>Repartidor: </b>Nombre: ${dTmp.repartidorNombre}, Email: ${dTmp.repartidorEmail} <br>`;

                        infoWindow.setContent(content);
                        infoWindow.open(map, marker);
                    }
                })(marker, i, data[i]))

            }

            map.setCenter(mariasLocation);

        }
    });
}


/* ── Registro en el sistema de módulos SPA ── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_delivery_full_map', init_delivery_full_map);

$(document).ready(function () {
    init_delivery_full_map();
});
