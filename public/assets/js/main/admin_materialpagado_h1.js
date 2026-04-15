function init_purchase(){

    // initialize datetimepickers

    $("#minDateIn").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect( date) {

            minDateIn=$("#minDateIn").val();
            minDateFin=$("#minDateFin").val();
            // --- NUEVA RUTA CI4 (Se quitó el 'backend/') ---
            window.location.href = route + 'admin/materialpagado_h1?DateIn='+minDateIn+'&DateFn='+minDateFin;

        }

    });



    $("#minDateFin").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(date) {

            minDateIn=$("#minDateIn").val();
            minDateFin=$("#minDateFin").val();
            // --- NUEVA RUTA CI4 (Se quitó el 'backend/') ---
            window.location.href = route + 'admin/materialpagado_h1?DateIn='+minDateIn+'&DateFn='+minDateFin;

        }

    });
    
    
    
    $("#minDateInMari").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect( date) {

            minDateInMari=$("#minDateInMari").val();
            minDateFinMari=$("#minDateFinMari").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h1marias?DateInMari='+minDateInMari+'&DateFnMari='+minDateFinMari;

        }

    });



    $("#minDateFinMari").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(date) {

            minDateInMari=$("#minDateInMari").val();
            minDateFinMari=$("#minDateFinMari").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h1marias?DateInMari='+minDateInMari+'&DateFnMari='+minDateFinMari;

        }

    });
    
    
        $("#DateIn2").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect( date) {

            DateIn2=$("#DateIn2").val();
            DateFn2=$("#DateFn2").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h2?DateIn2='+DateIn2+'&DateFn2='+DateFn2;

        }

    });



    $("#DateFn2").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(date) {

            DateIn2=$("#DateIn2").val();
            DateFn2=$("#DateFn2").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h2?DateIn2='+DateIn2+'&DateFn2='+DateFn2;

        }

    });
    
    $("#DateIn2marias").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect( date) {

            DateIn2marias=$("#DateIn2marias").val();
            DateFn2marias=$("#DateFn2marias").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h2marias?DateIn2marias='+DateIn2marias+'&DateFn2marias='+DateFn2marias;

        }

    });



    $("#DateFn2marias").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(date) {

            DateIn2marias=$("#DateIn2marias").val();
            DateFn2marias=$("#DateFn2marias").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h2marias?DateIn2marias='+DateIn2marias+'&DateFn2marias='+DateFn2marias;

        }

    });
    
    $("#DateIn3").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect( date) {

            DateIn3=$("#DateIn3").val();
            DateFn3=$("#DateFn3").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h3?DateIn3='+DateIn3+'&DateFn3='+DateFn3;

        }

    });



    $("#DateFn3").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(date) {

            DateIn3=$("#DateIn3").val();
            DateFn3=$("#DateFn3").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h3?DateIn3='+DateIn3+'&DateFn3='+DateFn3;

        }

    });
    
    $("#DateIn3marias").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect( date) {

            DateIn3marias=$("#DateIn3marias").val();
            DateFn3marias=$("#DateFn3marias").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h3marias?DateIn3marias='+DateIn3marias+'&DateFn3marias='+DateFn3marias;

        }

    });



    $("#DateFn3marias").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(date) {

            DateIn3marias=$("#DateIn3marias").val();
            DateFn3marias=$("#DateFn3marias").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h3marias?DateIn3marias='+DateIn3marias+'&DateFn3marias='+DateFn3marias;

        }

    });

    
    // Edmundo horario 4
    
    $("#DateIn4").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect( date) {

            DateIn4=$("#DateIn4").val();
            DateFn4=$("#DateFn4").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h4?DateIn4='+DateIn4+'&DateFn4='+DateFn4;

        }

    });



    $("#DateFn4").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(date) {

            DateIn4=$("#DateIn4").val();
            DateFn4=$("#DateFn4").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h4?DateIn4='+DateIn4+'&DateFn4='+DateFn4;

        }

    });
    
    $("#DateIn4marias").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect( date) {

            DateIn4marias=$("#DateIn4marias").val();
            DateFn4marias=$("#DateFn4marias").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h4marias?DateIn4marias='+DateIn4marias+'&DateFn4marias='+DateFn4marias;

        }

    });



    $("#DateFn4marias").datepicker({

        language: 'es',

        todayButton: new Date(),

        clearButton: true,

        autoClose: true,

        dateFormat: 'yyyy-mm-dd',

        onSelect: function onSelect(date) {

            DateIn4marias=$("#DateIn4marias").val();
            DateFn4marias=$("#DateFn4marias").val();
            // --- NUEVA RUTA CI4 ---
            window.location.href = route + 'admin/materialpagado_h4marias?DateIn4marias='+DateIn4marias+'&DateFn4marias='+DateFn4marias;

        }

    });


}

$(document).ready(function () {

    init_purchase();

});

/* ── Registro en el sistema de módulos SPA ────────────────── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_materialpagado_h1', init_purchase);
