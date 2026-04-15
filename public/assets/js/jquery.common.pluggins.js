(function ($) {

    $.fn.resetForm = function () {
        this.filter("form").each(function () {
            this.reset();
        });
        return this;
    };

    $.fn.setValue = function (value) {
        this.filter("select, input, textarea").each(function () {
            var element = $(this);
            switch (element.prop("tagName")) {
                case "INPUT":
                    switch (element.attr('type')) {
                        case "text":
                        case "email":
                        case "password":
                            element.val(value);
                            break;
                    }
                    break;
                case "SELECT":
                    element.setSelectValue(value);
                    break;
                case "TEXTAREA":
                    element.val(value);
                    break;
            }

        });
        return this;
    };
    $.fn.setSelectValue = function (value) {
        if (!value)
            value = -1;

        this.filter("select").each(function () {
            var select = $(this);
            select.find('option').each(function () {
                var opt = $(this);
                opt.removeAttr("selected");
                opt.selected = false;
                opt.prop("selected", false);

                var selected = false;
                if (!Array.isArray(value)) {
                    selected = opt.val() == value;
                }
                else {
                    for (var i = 0; i < value.length; i++) {
                        if (value[i] == opt.val()) {
                            selected = true;
                            break;
                        }
                    }
                }

                if (selected) {
                    opt.attr("selected", "selected");
                    opt.selected = true;
                    opt.prop("selected", true);

                }
            });


        });

        return this;
    };
    $.fn.clearValue = function () {
        this.filter("select, input, textarea, table").each(function () {
            var element = $(this);
            switch (element.prop("tagName")) {
                case "INPUT":
                    switch (element.attr('type')) {
                        case "text":
                        case "email":
                        case "password":
                            element.val("");
                            break;
                    }
                    break;
                case "SELECT":
                    element.clearSelectValue();
                    break;
                case "TEXTAREA":
                    element.val("");
                    break;
                case "TABLE":
                    element.find("tbody").empty();
                    break;
            }

        });
        return this;
    };
    $.fn.clearSelectValue = function () {
        this.filter("select").each(function () {
            var select = $(this);
            select.find('option').each(function () {
                var opt = $(this);
                opt.removeAttr("selected");
                opt.selected = false;
                opt.prop("selected", false);
            });

        });

        return this;
    };
    $.fn.getSelectedOption = function () {
        return $("option:selected", this);
    };

    $.fn.setDisabled = function () {
        this.prop("disabled", true);
        this.attr("disabled", "disabled");
        return this;
    };
    $.fn.setEnabled = function () {
        this.prop("disabled", false);
        this.removeAttr("disabled");

        return this;
    };

    $.fn.isChecked = function () {
        var _is = true;
        this.filter("input[type=radio], input[type=checkbox]").each(function () {
            _is = _is && $(this).is(":checked");
        });
        return _is;
    };
    $.fn.setChecked = function () {
        this.filter("input[type=radio], input[type=checkbox]").each(function () {
            $(this).attr("checked", "checked");
            $(this).checked = true;
            $(this).prop("checked", true);
        });

        return this;
    };
    $.fn.setUnchecked = function () {
        this.filter("input[type=radio], input[type=checkbox]").each(function () {
            $(this).removeAttr("checked");
            $(this).checked = false;
            $(this).prop("checked", false);
        });

        return this;
    };

}(jQuery));
