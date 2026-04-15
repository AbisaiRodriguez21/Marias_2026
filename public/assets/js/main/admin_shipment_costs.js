function init_shipment_costs() {
    $("div.map-container").gmapping();
}


/* ── Registro en el sistema de módulos SPA ── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_shipment_costs', init_shipment_costs);

$(document).ready(function () {
    init_shipment_costs();
});
