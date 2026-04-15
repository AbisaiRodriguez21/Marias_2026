function init_production_helper() {

    var $cbDeliveryType = $("#cbDeliveryType");
    var $dpDeliveryDate = $("#dpDeliveryDate");
    var $cbDeliveryHour = $("#cbDeliveryHour");
    var $btnSearch = $("#btnSearch");
    var $dvProductsContainer = $("#dvProductsContainer");
    var $dvMaterialContainer = $("#dvProductsMaterialContainer");

    function resetDeliveryDates() {
        $dpDeliveryDate.val("");
        resetDeliveryHours();
        resetModalMaterial();
    }

    function resetDeliveryHours() {
        $cbDeliveryHour.clearSelectValue();
        $dvProductsContainer.empty();
    }

    function resetModalMaterial() {
        $dvMaterialContainer.empty();
        productionMaterialManager.forEach((x) => {

            x["counter"] = 0;
            var counters = {};
            strawberryTypes.forEach((st) => {
                counters[st] = 0;
            });
            x["counters"] = counters;
        });
    }

    function getProductsByDeliveryTypeDateAndHour(dType, dDate, dStartHour, dFinishHour) {


        $.ajax({
            type: 'POST',
            url: route + 'admin/api/produccion/productos',
            dataType: 'JSON',
            data: {
                dType: dType,
                dDate: dDate,
                dStartHour: dStartHour,
                dFinishHour: dFinishHour
            },
            beforeSend: function () {
                msgbox('loading');
                resetModalMaterial();
            },
            success: function (response, status) {

                if (response.success) {

                    if (response.data && response.data.length > 0) {
                        $dvProductsContainer.empty();
                        (response.data || []).forEach((x) => {
                            $dvProductsContainer.append(
                                createProductCard(x)
                            );
                        });

                        calculateAndDisplayProductionMaterial((response.data || []));

                    }
                    else {
                        $dvProductsContainer.empty().html("<h2>No existen pedidos en el período especificado</h2>")
                    }

                } else {
                    console.log("Error while getting products by delivery type/date");
                    $dvProductsContainer.empty();
                }
                closeMsgBox();
            }

        });

    }

    function createProductCard(productInfo) {
        return $(`
                <div class="col-xs-12 col-sm-6 col-md-6 col-lg-3 product-item-container" 
                    data-product-description="${productInfo.id_descripcion}" 
                    data-product-units="${productInfo.unidades}">
					<div class="card">
						<div class="card-header text-center">
							${productInfo.modelo_producto}
						</div>
						<div class="card-body" style="padding: 0;">
							<div>
								<img src="${routeProdImg}${productInfo.imagen}" class="w-100 img-responsive">
							</div>
						</div>
						<div class="card-footer">
							<table class="w-100">
								<tr>
									<th valign="middle" class="w-75">Pedidos:</th>
									<td valign="middle" class="w-25 text-center text-danger" style="font-size: 2em; font-weight: 800;">
										${productInfo.unidades}
									</td>
								</tr>
								<tr>
									<th valign="middle" class="w-75">Creados:</th>
									<td valign="middle" class="w-25 text-center text-success" style="font-size: 2em; font-weight: 800;" 
									    contenteditable="true" 
									    data-max-units="${productInfo.unidades}"
									    data-done-units="${productInfo.unidades_realizadas}"
									    data-production-helper-id="${productInfo.id_produccion}" 
									    data-product-id="${productInfo.id_producto}">
										${productInfo.unidades_realizadas}
									</td>
								</tr>
							</table>

						</div>
					</div>
				</div>
                `);
    }

    function updateProductionUnits() {

        var $cell = $(this);
        var maxUnits = parseInt($cell.data("max-units"));
        var currentDoneUnits = parseInt($cell.data("done-units"));
        var productionHelperId = parseInt($cell.data("production-helper-id"));
        var productId = parseInt($cell.data("product-id"));

        //validations
        var tmpNewValue = $cell.text().trim();
        if (tmpNewValue == "" || !$.isNumeric(tmpNewValue)) {
            $cell.text(currentDoneUnits);
            return;
        }

        var newDoneUnits = Math.ceil(tmpNewValue);
        newDoneUnits = Math.min(Math.max(newDoneUnits, 0), maxUnits);
        console.log("New done units: " + newDoneUnits);
        console.log("Current done units: " + currentDoneUnits);

        $cell.text(newDoneUnits);

        if (newDoneUnits != currentDoneUnits) {
            $.ajax({
                type: 'POST',
                url: route + 'admin/api/produccion/actualizar',
                dataType: 'JSON',
                data: {
                    productionHelperId: productionHelperId,
                    productId: productId,
                    units: newDoneUnits
                },
                success: function (response, status) {
                    if (response.success) {
                        $cell.data("done-units", newDoneUnits)
                        $cell.text(newDoneUnits);
                        console.log("New done units: " + newDoneUnits);
                    } else {
                        $cell.text(currentDoneUnits);
                        console.log("Current done units: " + currentDoneUnits);
                        alert("Ocurrio un error al realizar la actualización. Inténtelo nuevamente.")
                    }

                }

            });
        }

    }

    function calculateAndDisplayProductionMaterial(products) {

        products.forEach((p) => {
            //finds product description config
            var units = parseInt(p.unidades);
            var pDesc = productsDescriptions.find((pd) => {
                return parseInt(pd.id_producto) == parseInt(p.id_producto);
            });
            if (pDesc) {
                var sType = strawberryTypes.indexOf(pDesc["t_fresa"]) >= 0 ? pDesc["t_fresa"] : "normal";
                productionMaterialManager.forEach((pmm) => {
                    var value = parseInt(pDesc[pmm["field"]] || 0);
                    pmm.counter += (value * units);
                    pmm.counters[sType] += (value * units);
                })
            }
        });


        var rows = "";
        var rowsCounter = 1;
        productionMaterialManager.forEach((pmm) => {
            var whiteClass = rowsCounter % 2 == 0 ? "production-material-item-white" : "";

            rows += `<div class="production-material-item ${whiteClass}"><span>${pmm.title}</span><span><b>${pmm.counter}</b></span></div>`;

            if (pmm.showStrawberryTypes) {
                rows += `<div class="production-material-item-extra-container ${whiteClass}" style="display: none;">`;
                strawberryTypes.forEach((st) => {
                    var value = pmm.counters[st];
                    rows += `<div class="production-material-item-extra"><span style="margin-left: 10px;">Fresa ${st}</span><span><b>${value}</b></span></div>`;
                });
                rows += "</div>"
            }
            rowsCounter++;
        });
        $dvMaterialContainer.append($(rows))
    }


    // initialize datetimepickers
    $dpDeliveryDate.datepicker({
        language: 'es',
        todayButton: new Date(),
        clearButton: true,
        autoClose: true,
        dateFormat: 'dd-mm-yyyy',
        onSelect: function onSelect(fd, date) {
            console.log(date);
            $dpDeliveryDate.trigger("change");
        }
    });

    //show datepicker when button clicked
    $('.input-group-append').on('click', function (e) {
        $(this).parent('.input-group').find('input').focus();
    });

    $cbDeliveryType.change(function () {
        console.log("Selected delivery date: " + $(this).getSelectedOption().val());
        resetDeliveryDates()
    });

    $dpDeliveryDate.change(function () {
        console.log("Selected delivery date: " + $(this).val());
        resetDeliveryHours();
        resetModalMaterial();
    });

    $cbDeliveryHour.change(function () {
        console.log("Selected delivery hour: " + $(this).getSelectedOption().val());
        $dvProductsContainer.empty();
    });

    $btnSearch.click(function () {

        var dType = $cbDeliveryType.getSelectedOption().val();
        var dDate = $dpDeliveryDate.val();
        var dHour = $cbDeliveryHour.getSelectedOption().val();

        if (dType != "none" && dDate != "" && dHour != "none") {

            getProductsByDeliveryTypeDateAndHour(
                dType,
                dDate,
                dHour.split("-")[0],
                dHour.split("-")[1]
            );

        }

    });

    $("body").on("blur", "td[contenteditable=true]", updateProductionUnits);
    $("body").on("click", "div.production-material-item", function () {
        $(this).next("div.production-material-item-extra-container").toggle(200);
    });


}


/* ── Registro en el sistema de módulos SPA ── */
window.AdminModules = window.AdminModules || { _registry: {}, register: function(n,f){ this._registry[n]=f; } };
window.AdminModules.register('admin_production_helper', init_production_helper);

$(document).ready(function () {
    init_production_helper();
});
