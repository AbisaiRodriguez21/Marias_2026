function init_purchase() {

    // initialize datetimepickers

    $("#minDate1").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(fd, date) {

            minDateFilter = new Date(date).getTime();

            $("#minDate1").trigger('keyup');

        }

    });



    $("#minDate2").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(fd, date) {

            maxDateFilter = new Date(this.value).getTime();

            $("#minDate2").trigger('keyup');

        }

    });



    $('#minDate1, #minDate2').keyup(function() {

        tbMaterialFull.draw();

    });



    $(".inputDayEntrega").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd'

    });


    // initializing data table and getting data


    var tbMaterialFull = $("#tbMaterialFull").DataTable({

        "destroy":true,

        "processing": true,

        ajax:{

            method:'POST',

            dataType:'JSON',

            // --- NUEVA RUTA CI4 ---
            url: route + 'admin/api/material/full-detalle',

            dataSrc:'data'

        },

        columns:[
            {

                data: 'imagen',

                render: function ( data,status,row )  {

                    if (data == '') {
                        
                        return `<span class="badge badge-danger">Error no se encontro imagen</span>`;

                    } else  {

                       // --- MEJORA RUTA IMAGEN CI4 ---
                       return `
                        <img class="d-block w-100" src="${route}assets/img/modelos/${data}" alt="First slide">
                        `;

                    } 

                }

            },
            
            {data: 'producto'},
            
            {data: 'diaEntrega'},

            {data: 'cantidad'},

            {data: 'material'},

            {data: 'sumacantidad'}

        ]

    });


    //adds datatable filtering function


    $.fn.dataTable.ext.search.push(function(settings, data, dataIndex) {

        // filters values

        var dateMin = parseInt(new Date($('#minDate1').val()).getTime());

        var dateMax = parseInt(new Date($('#minDate2').val()).getTime());


        //data values to match

        var date = parseFloat(new Date(data[2]).getTime()) || 2;


        var filter_date = false;

        if ((isNaN(dateMin) && isNaN(dateMax)) ||

            (isNaN(dateMin) && date <= dateMax) ||

            (dateMin <= date && isNaN(dateMax)) ||

            (dateMin <= date && date <= dateMax)) {

            filter_date = true;

        }

        return filter_date;

    });

}


$(document).ready(function() {

    init_purchase();

});

/* ── Registro en el sistema de módulos SPA ────────────────── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_material_pedido', init_purchase);
