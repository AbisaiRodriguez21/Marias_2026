function filterListBy(filterBy) {

    switch (filterBy) {
        case "P":
            $(".list-group-item.delivered").hide();
            $(".list-group-item.non-delivered").show();
            break;
        case "E":
            $(".list-group-item.non-delivered").hide();
            $(".list-group-item.delivered").show();
            break;
    }

}

$(document).ready(function () {

    $(".filter-button").click(function () {
        var fb = $(this);
        $(".filter-button").removeClass("active").removeClass("btn-info");
        fb.addClass("active").addClass("btn-info")

        filterListBy(fb.data("filter-by"));
    });

    $(".filter-button.active").trigger("click");


});