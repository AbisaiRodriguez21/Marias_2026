function init_expirar() {

    var tbExpira = $("#tbExpira").DataTable({
        destroy: true,
        processing: true,
        ajax: {
            method: 'POST',
            dataType: 'JSON',
            url: route + 'admin/api/expirar',
            dataSrc: 'data'
        },
        columns: [
            { data: 'numeroOrden' },
            { data: 'nombreCliente' },
            { data: 'telefonoCliente' },
            { data: 'modelo' },
            { data: 'fechaCaptura' },
            { data: 'cantidad' },
            { data: 'almacen' },
            {
                data: 'precio',
                render: function (data) {
                    return '$' + parseFloat(data).toFixed(2);
                }
            },
            {
                defaultContent: '<button type="button" class="btn btn-danger btn-sm btnCancelarExpirar"><i class="fas fa-ban"></i> Cancelar</button>'
            }
        ]
    });

    // Click: abrir modal de confirmación
    $(document).on('click', '.btnCancelarExpirar', function () {
        var tr   = $(this).closest('tr');
        var data = tbExpira.row(tr).data();
        if (!data) return;

        $('#nameClientUpdate').text(data.nombreCliente);
        $('#inCancel').val(data.numeroOrden);
        $('#confirmUpdateExpirar').modal('show');
    });

    // Click: confirmar cancelación
    $(document).on('click', '#btnCancelPedido', function () {
        var orden = $('#inCancel').val();

        $.ajax({
            type: 'POST',
            url: route + 'admin/api/pedido/cancelar',
            dataType: 'JSON',
            data: { orden: orden },
            beforeSend: function () {
                $('#confirmUpdateExpirar').modal('hide');
            },
            success: function (response) {
                if (response.status === 'success') {
                    tbExpira.ajax.reload();
                    msgbox('success', 'Pedido cancelado exitosamente');
                } else {
                    msgbox('error', 'Ocurrió un error, inténtalo nuevamente');
                }
            }
        });
    });
}

$(document).ready(function () {
    init_expirar();
});

/* ── Registro en el sistema de módulos SPA ────────────────── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_expirar', init_expirar);
