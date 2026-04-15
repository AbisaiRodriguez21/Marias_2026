(function ($) {
    $.fn.gmapping = function (options) {

        var opts = $.extend({}, $.fn.gmapping.defaults, options || {});
        var gMapsDistanceMatrixService = new google.maps.DistanceMatrixService();

        //maps functions
        function setControlLocationValues(location, $controls) {
            $controls.locationControl.val(location['lat'] + ',' + location['lng']);
        }

        function calculateCostBetweenPoints(dstLoc, $controls) {

            gMapsDistanceMatrixService.getDistanceMatrix({
                origins: [opts.sourcelocation],
                destinations: [dstLoc],
                travelMode: 'DRIVING',
                unitSystem: google.maps.UnitSystem.METRIC,
            }, function (response, status) {

                if (status == 'OK') {

                    $controls.addressControl.val(response.destinationAddresses);

                    var distance = response.rows[0].elements[0].distance['text'].split(' ');
                    if ((parseFloat(distance[0]) <= 2 && distance[1] == 'km') || (distance[1] == 'm')) {
                        $controls.costControl.val(opts.basecost.toFixed(2));
                    } else {
                        var shipmentCost = ((parseFloat(distance[0]) - 2) * opts.costbykm) + opts.basecost;
                        $controls.costControl.val(shipmentCost.toFixed(2));
                    }
                }

            });

        }

        function addMarkerDragendListener(marker, $controls) {

            google.maps.event.addListener(marker, 'dragend', function (event) {

                var newLoc = {
                    lat: this.getPosition().lat(),
                    lng: this.getPosition().lng()
                };

                setControlLocationValues(newLoc, $controls);

                calculateCostBetweenPoints(newLoc, $controls);
            });

        }

        function removeMarker(marker) {
            //remove current destination marker
            google.maps.event.clearListeners(marker, 'dragend');
            marker.setMap(null);
            marker = null;
        }

        function createMap(dstLoc, $controls) {

            var obj = {
                originalSsourceLocation: opts.sourcelocation,
                originalDestinationLocation: dstLoc,
                controls: $controls,
                map: null,
                destinationLocationMarker: null,
                updatePosition: function (location) {

                    //removes current marker
                    removeMarker(this.destinationLocationMarker);

                    //creates new marker and adds handler for drag event
                    this.destinationLocationMarker = new google.maps.Marker({
                        map: this.map,
                        position: location,
                        draggable: true,
                        title: "Destino"
                    });

                    addMarkerDragendListener(this.destinationLocationMarker, this.controls);

                    //updates location control value
                    setControlLocationValues(location, this.controls);

                    //execute cost calcs
                    calculateCostBetweenPoints(location, this.controls);

                    // sets map to center
                    this.map.setZoom(16);
                    this.map.setCenter(location);

                },
                resetPosition: function () {
                    this.updatePosition(this.originalDestinationLocation)
                }
            };


            // initializing map
            obj.map = new google.maps.Map(
                $controls.mapControl[0],
                {
                    center: dstLoc,
                    zoom: 16
                });

            if (opts.showsourcemarker) {
                //settings Maria's source marker
                new google.maps.Marker({
                    position: opts.sourcelocation,
                    map: obj.map,
                    title: 'Marias de chocolate'
                });
            }

            //settings search box
            var searchBox = new google.maps.places.SearchBox(
                $controls.addressControl[0]
            );


            obj.destinationLocationMarker = new google.maps.Marker({
                map: obj.map,
                position: dstLoc,
                draggable: true,
                title: "Destino"
            });

            addMarkerDragendListener(obj.destinationLocationMarker, $controls);

            // maps handlers

            google.maps.event.addListener(obj.map, 'bounds_changed', function () {
                var bounds = obj.map.getBounds();
                if (bounds != null)
                    searchBox.setBounds(bounds);
            });

            google.maps.event.addListener(searchBox, 'places_changed', function () {

                var places = searchBox.getPlaces();

                if (places.length == 0) {
                    return;
                }

                //remove current destination marker
                removeMarker(obj.destinationLocationMarker);

                var bounds = new google.maps.LatLngBounds();

                places.forEach(function (place, id) {

                    if (!place.geometry) {
                        console.log("Returned place contains no geometry");
                        return;
                    }

                    var location = {
                        lat: place.geometry.location.lat(),
                        lng: place.geometry.location.lng()
                    };

                    obj.destinationLocationMarker = new google.maps.Marker({
                        map: obj.map,
                        position: location,
                        draggable: true,
                        title: "Destino"
                    });

                    addMarkerDragendListener(obj.destinationLocationMarker, $controls);


                    if (place.geometry.viewport) {
                        // Only geocodes have viewport.
                        bounds.union(place.geometry.viewport);
                    } else {
                        bounds.extend(place.geometry.location);
                    }

                    calculateCostBetweenPoints(location, $controls);

                    setControlLocationValues(location, $controls);

                });

                obj.map.fitBounds(bounds);

            });


            setControlLocationValues(dstLoc, $controls);

            calculateCostBetweenPoints(dstLoc, $controls);


            return obj;

        }

        this.filter("div.map-container").each(function () {

            var mapContainer = $(this)
            var $controls = {
                addressControl: mapContainer.find("input.address-control"),
                costControl: mapContainer.find("input.cost-control"),
                mapControl: mapContainer.find("div.map-control"),
                locationControl: mapContainer.find("input.location-control")
            };

            var _object = null;

            //settings current location marker
            if (navigator.geolocation) {

                navigator.geolocation.getCurrentPosition(function (currentGeoLocation) {

                    var currentLocation = {
                        lat: currentGeoLocation.coords.latitude,
                        lng: currentGeoLocation.coords.longitude
                    };
                    _object = createMap(currentLocation, $controls);
                    mapContainer.data("map", _object);
                }, function () {
                    _object = createMap(opts.defaultdestinationlocation, $controls);
                    mapContainer.data("map", _object);
                    if (opts.errorgeolocationcallback && $.isFunction(opts.errorgeolocationcallback)) {
                        opts.errorgeolocationcallback();
                    }
                })
            } else {
                _object = createMap(opts.defaultdestinationlocation, $controls);
                mapContainer.data("map", _object);
                if (opts.errorgeolocationcallback && $.isFunction(opts.errorgeolocationcallback)) {
                    opts.errorgeolocationcallback();
                }
            }


        });

        return this;
    };

    $.fn.gmapping.defaults = {
        basecost: 60,
        costbykm: 9,
        sourcelocation: {lat: 19.057220, lng: -98.174691},
        defaultdestinationlocation: {lat: 19.057220, lng: -98.174691},
        showsourcemarker: true,
        errorgeolocationcallback: undefined
    };

})(jQuery);
