/**
 * admin_payments.js
 *
 * Gestión de pagos del panel de administración.
 *
 * PATRÓN SPA:
 * ──────────────────────────────────────────────────────────────
 *  1. window.AdminModules.register() registra init_payments para que
 *     admin-nav.js lo llame después de cada inyección AJAX.
 *
 *  2. Todos los eventos delegados usan namespace ".payments" para
 *     poder hacer .off() sin borrar handlers de otros módulos.
 *
 *  3. La DataTable se destruye antes de reinicializar para evitar
 *     el error "Cannot reinitialise DataTable".
 *
 *  4. El filtro personalizado (ext.search) se registra UNA SOLA VEZ
 *     globalmente para evitar acumulación al navegar de ida y vuelta.
 * ──────────────────────────────────────────────────────────────
 */

/* ── Variable de módulo (persiste entre llamadas a init) ─── */
var tbListPagos = null;

/* ── Filtro de fechas/status (se registra una sola vez) ──── */
var _paymentsFilterRegistered = false;

function _registerPaymentsFilter() {
    if (_paymentsFilterRegistered) return;
    _paymentsFilterRegistered = true;

    $.fn.dataTable.ext.search.push(function (settings, data) {
        // Solo aplica a la tabla de pagos
        if (settings.nTable && settings.nTable.id !== 'tbPagos') return true;

        var min     = parseInt(new Date($('#date1').val()).getTime());
        var max     = parseInt(new Date($('#date2').val()).getTime());
        var fStatus = $('#cbPaymentStatus option:selected').val();

        // Normalizar fecha (MySQL puede devolver 'YYYY-MM-DD HH:MM:SS')
        var rawDate0 = (data[0] || '').trim().replace(' ', 'T');
        var date     = parseFloat(new Date(rawDate0).getTime()) || 0;
        // Extraer texto limpio del HTML de la columna de estatus (e.g. quita <span>...)
        var status   = (data[6] || '').replace(/<[^>]*>/g, '').trim();

        var filter_date =
            (isNaN(min) && isNaN(max)) ||
            (isNaN(min) && date <= max) ||
            (min <= date && isNaN(max)) ||
            (min <= date && date <= max);

        var filter_status = false;
        switch (fStatus) {
            case 'P': filter_status = status.toUpperCase() !== 'PAGADO'; break;
            case 'E': filter_status = status.toUpperCase() === 'PAGADO';  break;
            default:  filter_status = true;
        }

        return filter_date && filter_status;
    });
}


/* ── Función principal de inicialización ───────────────────── */

function init_payments() {

    var route = $('#route').val() || '';

    /* Registrar el filtro personalizado una sola vez */
    _registerPaymentsFilter();

    /* Destruir instancia previa si existe */
    if (tbListPagos !== null) {
        try { tbListPagos.destroy(); } catch(e) {}
        tbListPagos = null;
    }

    /* Datepickers */
    $('#date1').datepicker({
        language:    'es',
        todayButton: new Date(),
        clearButton: true,
        autoClose:   true,
        dateFormat:  'yyyy-mm-dd',
        onSelect: function () {
            if (tbListPagos) tbListPagos.draw();
        }
    });

    $('#date2').datepicker({
        language:    'es',
        todayButton: new Date(),
        clearButton: true,
        autoClose:   true,
        dateFormat:  'yyyy-mm-dd',
        onSelect: function () {
            if (tbListPagos) tbListPagos.draw();
        }
    });

    /* Quitar handlers previos del namespace antes de re-vincular */
    $(document)
        .off('keyup.payments change.payments click.payments');

    $('#date1, #date2').off('keyup.payments').on('keyup.payments', function () {
        if (tbListPagos) tbListPagos.draw();
    });

    $('#cbPaymentStatus').off('change.payments').on('change.payments', function () {
        if (tbListPagos) tbListPagos.draw();
    });

    /* Botón "Pagar" — abre modal con datos de la fila */
    $(document).on('click.payments', '.btnModalPayment', function () {

        var tr      = $(this).closest('tr');
        var dataPay = tbListPagos ? tbListPagos.row(tr).data() : null;

        if (!dataPay) return;

        if (dataPay.baucher == '0') {
            $('#baucherConfirmPayment').prop('src', route + 'assets/img/baucher/noBaucher.jpg');
        } else {
            $('#baucherConfirmPayment').prop('src', route + 'assets/img/baucher/' + dataPay.baucher);
        }

        $('#dniUpdate').val(dataPay.numeroOrden);
        $('#checkPay').prop('checked', dataPay.statusPago == 1);
    });

    /* Checkbox de pago */
    $(document).on('change.payments', '#checkPay', function () {

        var data = {
            status: $(this).is(':checked') ? 1 : 0,
            dni:    $('#dniUpdate').val()
        };

        $.ajax({
            type:     'POST',
            url:      route + 'admin/api/pagos/actualizar',
            dataType: 'JSON',
            data:     data,
            beforeSend: function () { msgbox('loading'); },
            success: function (response) {
                if (tbListPagos) tbListPagos.ajax.reload();
                $('#modalPayment').modal('hide');

                if (response.status === 'success') {
                    msgbox('success', 'Transacción Realizada exitosamente');
                } else if (response.status === 'warning') {
                    msgbox('warning', response.message);
                    $('#checkPay').prop('checked', false);
                } else {
                    msgbox('error', 'Ocurrió un error inesperado. Si el problema persiste, contacte al Administrador.');
                    $('#checkPay').prop('checked', false);
                }
            }
        });
    });

    /* Icono de baucher — abre visor */
    $(document).on('click.payments', '.yesImgBaucher', function () {
        var img = $(this).data('img');
        $('#imgBaucher').show();
        $('#baucherContent').attr('src', img);
        $('body').css('overflow', 'hidden');
    });

    $('#closeModalImg').off('click.payments').on('click.payments', function () {
        $('#imgBaucher').hide();
        $('body').css('overflow', 'auto');
    });

    /* ── DataTable ──────────────────────────────────────────── */
    tbListPagos = $('#tbPagos').DataTable({
        processing: true,
        ajax: {
            method:   'POST',
            dataType: 'JSON',
            url:      route + 'admin/api/pagos/lista',
            dataSrc:  'data'
        },
        columns: [
            { data: 'diaEntrega',    className: 'text-center' },
            { data: 'numeroOrden',   className: 'text-center' },
            { data: 'nombreCliente' },
            { data: 'montoPago',     className: 'text-right' },
            {
                data: 'tipoPago',
                className: 'text-center',
                render: function (data) {
                    if (data == '0')      return '<label class="badge badge-danger">Desconocido</label>';
                    else if (data == '1') return '<label class="badge badge-primary">PayPal</label>';
                    else                  return '<label class="badge badge-dark">Tranferencia</label>';
                }
            },
            {
                data: 'statusPago',
                className: 'text-center',
                render: function () {
                    /* Usar CLASE (btnModalPayment), no id, para evitar IDs duplicados */
                    return '<button type="button" class="btn btn-outline-primary btn-sm btnModalPayment" ' +
                           'data-toggle="modal" data-target="#modalPayment">Pagar</button>';
                }
            },
            {
                data: 'statusPago',
                className: 'text-center',
                render: function (data) {
                    if (data == '0')      return '<span class="badge badge-danger">Pago pendiente</span>';
                    else if (data == '1') return '<span class="badge badge-success">Pagado</span>';
                    else if (data == '2') return '<span class="badge badge-warning">Abono</span>';
                    return '';
                }
            },
            {
                data: 'nota',
                render: function (data) {
                    return (data == '0') ? 'Sin notas' : data;
                }
            },
            {
                data: 'baucher',
                className: 'text-center',
                render: function (data, type, row, meta) {
                    var routeVal = ($('#route').val() || '');
                    if (data == '0') {
                        return '<span class="fas fa-ban noImgBaucher"></span>';
                    } else {
                        /* Usar CLASE (yesImgBaucher), no id, para evitar IDs duplicados */
                        return '<span class="fas fa-image yesImgBaucher" ' +
                               'data-img="' + routeVal + 'assets/img/baucher/' + data + '"></span>';
                    }
                }
            }
        ]
    });
}


/* ── Registro en el sistema de módulos SPA ─────────────────── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_payments', init_payments);


/* ── Carga inicial (página completa con F5) ────────────────── */
$(document).ready(function () {
    init_payments();
});
