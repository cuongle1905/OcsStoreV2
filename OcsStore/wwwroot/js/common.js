/// <reference path="../../globals.d.ts" />

Date.prototype.ddMM = function () {
    const dd = this.getDate().toString().padStart(2, '0');
    // JavaScript months are 0-indexed, so we add 1
    const MM = (this.getMonth() + 1).toString().padStart(2, '0');
    return `${dd}${MM}`;
};
Date.prototype.ddMMyyyy = function () {
    const dd = this.getDate().toString().padStart(2, '0');
    // JavaScript months are 0-indexed, so we add 1
    const MM = (this.getMonth() + 1).toString().padStart(2, '0');
    const yyyy = this.getFullYear();
    return `${dd}/${MM}/${yyyy}`;
};
Date.prototype.dd = function () {
    const dd = this.getDate().toString().padStart(2, '0');
    return dd;
};
Date.prototype.MM = function () {
    const MM = (this.getMonth() + 1).toString().padStart(2, '0');
    return MM;
};
Date.prototype.HHmm = function () {
    const hours = String(this.getHours()).padStart(2, '0');
    const minutes = String(this.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`; // e.g., "09:05" or "14:30"
};
Date.prototype.addDays = function (days) {
    var date = new Date(this.valueOf());
    date.setDate(date.getDate() + days);
    return date;
}
Date.prototype.setHHmm = function (time) {
    const [hours, minutes] = time.split(':').map(Number);
    var date = new Date(this.valueOf());
    date.setHours(hours, minutes);
    return date;
}
Date.prototype.getDateWithoutTime = function () {
    return new Date(this.getFullYear(), this.getMonth(), this.getDate());
};
Date.prototype.firstDateOfMonth = function () {
    return new Date(this.getFullYear(), this.getMonth(), 1);
};
Date.prototype.firstDateOfYear = function () {
    return new Date(this.getFullYear(), 0, 1);
};
Date.prototype.endDateOfYear = function () {
    return new Date(this.getFullYear(), 11, 31);
};
Date.prototype.endDateOfMonth = function () {
    let year = this.getFullYear();
    let month = this.getMonth();
    if (month == 12) {
        month = 1;
        year += 1;
    } else
        month += 1;

    let date = new Date(year, month, 1);
    return date.addDays(-1);
};
Date.prototype.addDays = function (days) {
    const date = this.getDateWithoutTime();
    date.setDate(this.getDate() + days);
    return date;
};
function isNotEmpty(e) {
    return e != undefined && e != null && e.length > 0;
}

$.fn.createButton = function (e) {
    const $button = this.dxButton(e);
    adjustButtonIconIfNeeded(e, this);
    return $button;
};

var True = true;
var False = false;
var isLightPageHeader = false;
var isShowingDetail = false;
var isAdmin = false;
var itemGroupId = 0;
var customerId = 0;
const defaultDateRange = { fromDate: (new Date()).firstDateOfMonth(), toDate: (new Date()).firstDateOfMonth().endDateOfMonth() };
var isShowingUserMenu = false;
var pageTitle = "";
var goBackUrl = "/";
var isDataExpanded = false;
var goBackAfterSaving = false;
const numberFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const numberFormatter1 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
var selectedDateValue = 0;
var selectedDate = new Date();
var dateRangeBox = defaultDateRange;
var filterBox = function () { };
var mainList;
var dataViewConfig = {
    Name: "", FromDate: defaultDateRange.fromDate, ToDate: defaultDateRange.toDate,
    filters: [{ Name: "customers", Title: "Khách hàng", Values: [], SearchEnabled: true, SelectedValues: [] }, { Name: "paymentStatus", Title: "Thanh toán", Values: [], SelectedValues: [] }],
    onSelectedValuesChanged: function () { reloadList(); }
};

/** @@type {any[]} */
var summaryItems = [];
var onListLoad = function () { };

function getCurrentDateTime() {
    const now = new Date();
    return [now.getDateWithoutTime(), now.HHmm()];
}

function defaultOnGridContentReady(e) {
    $(".dx-header-row > td").css("text-align", "center");

    if (typeof expandCollapseData === "function") {
        expandCollapseData();
    }
}

function onGridContentReadyExpandFirstGroup(e) {
    defaultOnGridContentReady(e);
    expandFirstTableGroup();
}

function defaultOnCellPrepared(e) {
    if (e.rowType === 'group' && e.column.command === 'expand') {
        e.cellElement.css('display', 'none');
    }
}

function defaultOnEditorPreparing(e) {
    if (e.parentType === "dataRow") {
        e.editorOptions.valueChangeEvent = "keyup";
    }
}

function cssColorForItemType(itemType) {
    return (itemType == 1 ? "green" : (itemType == 3 ? "blue" : "brown"));
}

function displayCell(container, options, prefix, prefixColor) {
    container.html(`<div><span class='${prefixColor} me-2'>${prefix}</span>${options.text}</div>`);
}

function sohCellTemplate(container, options) {
    let sohWarning = options.data.SohWarning;
    console.log("sohWarning", sohWarning);
    if (sohWarning) {
        container.html(`<div class='red'>${options.text}</div>`);
    } else {
        container.text(options.text);
    }
}

function percentCellTemplate(container, options) {
    container.html(`${options.text}<span style='font-size:0.9rem; margin-left:0.1rem;'>%</span>`);
}

function onNumberBoxFocusIn(e) {
    // Find the nested input element and select all text
    const inputElement = e.element.get(0).querySelector("input.dx-texteditor-input");
    if (inputElement) {
        inputElement.select();

        // Prevent the browser's native mouseup event from immediately un-selecting the text
        $(inputElement).one("mouseup", function (event) {
            event.preventDefault();
        });
    }
}

function emptyZeroNumberCellText(cellInfo) {
    if (cellInfo.value === null || cellInfo.value === 0 || cellInfo.value === undefined) {
        return ""; // Set your empty text or placeholder here
    }
    return cellInfo.valueText; // Returns the default formatted value
}

function onRowPreparedInactive(e) {
    if (e.rowType === "data" && e.data.Inactive) {
        e.rowElement.css("color", "var(--red)");
        e.rowElement.css("text-decoration", "line-through");
    }
}

function gridDataLoadedForUsedData(records) {
    // console.log("records", records);
    const notUsedRecord = records.find(i => i.Used == false);
    // console.log("notUsedRecord", notUsedRecord);
    $("#main-grid").dxDataGrid("columnOption", "Action", "visible", notUsedRecord != undefined);
}

function deleteActionCellTemplate(container, options) {
    console.log("deleteActionCellTemplate", options.data.AllowDelete);
    if (options.data.AllowDelete == undefined || options.data.AllowDelete)
        container.html(`<a href="#" class="icon-link" onclick="deleteRowData(event, ${options.rowIndex});"><i class="bi bi-trash"></i></a>`)
}

function editTimeCellTemplate(container, options) {
    container.html(`<a href="#" class="text-link" onClick="editRowDateTime(event, ${options.rowIndex});">${options.text}</a>`);
}

function editTimeCellTemplateForContent(container, options, htmlContent) {
    container.html(`<a href="#" class="text-link" onClick="editRowDateTime(event, ${options.rowIndex});">${htmlContent}</a>`);
}

function linkCellTemplate(container, options) {
    container.html(`<a href="#" class="text-link" onClick="cellLinkClicked(event, ${options.rowIndex});">${options.text}</a>`);
}

var cellLinkUrl = '';

function cellLinkClicked(e, rowIndex) {
    e.preventDefault();
    let grid = $("#main-grid").dxDataGrid("instance");
    const visibleRows = grid.getVisibleRows();
    const rowData = visibleRows[rowIndex].data;
    location.href = cellLinkUrl + (cellLinkUrl.includes("?") ? "&" : "?" ) + `id=${rowData.Id}`;
}

String.prototype.lowercaseFirstLetter = function () {
    return this.charAt(0).toLowerCase() + this.slice(1);
};

var deleteUrl = '';
var deleteRowKeyFields = [];

function deleteRowData(e, rowIndex) {
    e.preventDefault();
    let grid = $("#main-grid").dxDataGrid("instance");
    const hasNameColumn = grid.columnOption("Name") !== undefined;
    const visibleRows = grid.getVisibleRows();
    const rowData = visibleRows[rowIndex].data;
    const name = (hasNameColumn ? `'${rowData.Name}'` : "dữ liệu");
    let data = {};
    if (deleteRowKeyFields.length > 0) {
        for (keyField of deleteRowKeyFields) {
            data[keyField] = rowData[keyField];
        }
    } else {
        for (var i = 0; i < dataRowKeyFields.length; i++) {
            data[dataRowKeyParamNames[i]] = rowData[dataRowKeyFields[i]];
        }
    }
    console.log("deleteRowData", rowIndex, data);

    DevExpress.ui.dialog.confirm(`<i>Bạn có chắc chắn muốn xóa ${name}?</i>`, "Xác nhận").then(function (dialogResult) {
        if (dialogResult) {
            $.ajax({
                url: deleteUrl,
                method: "POST",
                "data": data,
                success: function (result) {
                    reloadData();
                },
                error: handleAjaxError
            });
        }
    });
}

var editDateTimeUrl = '@Url.Action("EditDateTime", "ControllerName")';
var editDateTimePopup;
var editDateTimeRowData;

function editRowDateTime(e, rowIndex) {
    e.preventDefault();
    let grid = $("#main-grid").dxDataGrid("instance");
    const visibleRows = grid.getVisibleRows();
    const rowData = visibleRows[rowIndex].data;
    let data = {};

    if (typeof setEditDateTimeParams === "function") {
        setEditDateTimeParams(data, rowData);
    } else {
        for (var i = 0; i < dataRowKeyFields.length; i++) {
            data[dataRowKeyParamNames[i]] = rowData[dataRowKeyFields[i]];
        }
    }
    console.log("Call editRowDateTime", rowIndex, rowData, new Date(rowData.Date), rowData.Time);
    editDateTimeRowData = data;

    showEditDateTimePopup({ title: "Sửa ngày giờ", date: new Date(rowData.Date), time: rowData.Time });
}

function showEditDateTimePopup(e) {
    let popupContainer = $("#edit-date-time-popup");
    if (popupContainer.length == 0) {
        popupContainer = $(`<div id="edit-date-time-popup" />`)
        $("#main-content").append(popupContainer);
    }

    if (editDateTimePopup == undefined) {
        editDateTimePopup = $("#edit-date-time-popup").dxPopup({
            width: "auto",
            height: "auto",
            visible: false,
            dragEnabled: true,
            hideOnOutsideClick: true,
            showTitle: true,
            title: "Sửa ngày giờ",
            position: {
                my: "top",
                at: "top",
                of: "window",
                offset: { x: 0, y: 100 }
            },
            contentTemplate: function () {
                const container = $("<div />");
                appendDateTimeFields({ container: container, date: e.date, time: e.time, width: "18rem", idPrefix: "edit-popup", direction: "vertical" });
                return container;
            },
            toolbarItems: [{
                widget: "dxButton",
                toolbar: "bottom",
                location: "center",
                options: {
                    width: "auto",
                    height: "auto",
                    text: "Bỏ qua",
                    stylingMode: "outlined",
                    onClick: function () {
                        editDateTimePopup.hide();
                    }
                }
            }, {
                widget: "dxButton",
                toolbar: "bottom",
                location: "center",
                options: {
                    width: "auto",
                    id: "edit-popup-date-time-save-button",
                    height: "auto",
                    text: "Lưu",
                    stylingMode: "contained",
                    onClick: editRowDateTimeData
                }
            }]
        }).dxPopup("instance");
    }

    if (e.title != undefined)
        editDateTimePopup.option("title", e.title);

    let toolbarItems = editDateTimePopup.option("toolbarItems");
    toolbarItems[1].options.onClick = e.onClick ?? editRowDateTimeData;

    editDateTimePopup.option("toolbarItems", toolbarItems);

    editDateTimePopup.show();
}

function editRowDateTimeData() {
    editDateTimeRowData.date = $("#edit-popup-date-box").dxDateBox("instance").option("value").toISOString();
    editDateTimeRowData.time = $("#edit-popup-time-box").dxDateBox("instance").option("text");
    console.log("editRowDateTimeData", editDateTimeRowData);
    $.ajax({ url: editDateTimeUrl, method: "POST", "data": editDateTimeRowData,
        success: function (result) {
            editDateTimePopup.hide();
            reloadData();
        },
        error: handleAjaxError
    });
}

var editDateNumberPopup;

function showInputDateNumberPopup(e) {
    let popupContainer = $("#input-date-number-popup");
    if (popupContainer.length == 0) {
        popupContainer = $(`<div id="input-date-number-popup" />`)
        $("#main-content").append(popupContainer);
    }

    editDateNumberPopup = $("#input-date-number-popup").dxPopup({
        width: "auto", height: "auto", visible: true, dragEnabled: true, hideOnOutsideClick: true, showTitle: true, title: e.title,
        position: { my: "center", at: "center", of: "window", offset: { x: 0, y: -10 } },
        contentTemplate: function () {
            const container = $("<div />");
            appendDateNumberFields({ container: container, date: e.date, value: e.value, width: "18rem", idPrefix: "input-date-number-popup", direction: "vertical" });
            return container;
        },
        toolbarItems: [{
            widget: "dxButton", toolbar: "bottom", location: "center",
            options: { width: "auto", height: "auto", text: "Bỏ qua", stylingMode: "outlined",
                onClick: function () {
                    editDateNumberPopup.hide();
                }
            }
        }, {
            widget: "dxButton", toolbar: "bottom", location: "center",
            options: { width: "auto", id: "input-popup-date-number-save-button", height: "auto", text: "Lưu", stylingMode: "contained", onClick: e.onClick }
        }]
    }).dxPopup("instance");

    editDateNumberPopup.show();
}

var inputNumberPopup;
var inputNumberPopupBox;
var inputNumberPopupOldValue;
function showInputNumberPopup(e) {
    let popupContainer = $("#input-number-popup");
    if (popupContainer.length == 0) {
        popupContainer = $(`<div id="input-number-popup" />`)
        $("body").append(popupContainer);
    }

    inputNumberPopupOldValue = e.value;

    inputNumberPopup = $("#input-number-popup").dxPopup({
        width: "auto", height: "auto", visible: true, dragEnabled: true, hideOnOutsideClick: true, showTitle: true, title: e.title,
        position: { my: "center", at: "center", of: "window", offset: { x: 0, y: -10 } },
        contentTemplate: function () {
            const container = $("<div />");
            inputNumberPopupBox = appendNumberBox({ container: container, value: e.value, suffix: e.suffix, width: "200px", height: "30px", id: "input-number-popup-box" });
            return container;
        },
        toolbarItems: [{
            widget: "dxButton", toolbar: "bottom", location: "center",
            options: {
                width: "92px", height: "auto", text: "Bỏ qua", type: "default", stylingMode: "outlined",
                onClick: function () {
                    inputNumberPopup.hide();
                    $("#input-number-popup").html("");
                }
            }
        }, {
            widget: "dxButton", toolbar: "bottom", location: "center",
            options: {
                width: "92px", height: "auto", text: "Lưu", type: "default", stylingMode: "contained", onClick: function () {
                    let value = inputNumberPopupBox.option("value");
                    if (value != inputNumberPopupOldValue && e.onValueChanged(value, inputNumberPopupOldValue)) {
                        inputNumberPopup.hide();
                        $("#input-number-popup").html("");
                    }
                }
            }
        }]
    }).dxPopup("instance");

    inputNumberPopup.show();
}

var inputDateTimePopup;

var inputDateTimeValues = {};
function showInputDateTimePopup(e) {
    let popupContainer = $("#input-date-time-popup");
    if (popupContainer.length == 0) {
        popupContainer = $(`<div id="input-date-time-popup" />`)
        $("body").append(popupContainer);
    }
    inputDateTimeValues.id = e.dataId;
    if (e.target != undefined)
        inputDateTimeValues.target = e.target;

    inputDateTimePopup = $("#input-date-time-popup").dxPopup({
        width: "auto", height: "auto", visible: true, dragEnabled: true, hideOnOutsideClick: true, showTitle: true, title: e.title ?? "Sửa ngày giờ",
        position: { my: "center", at: "center", of: "window", offset: { x: 0, y: -10 } },
        contentTemplate: function () {
            const container = $("<div />");
            appendDateTimeFields({ container: container, date: e.date, time: e.time, width: "18rem", idPrefix: "input-date-time-popup", direction: "vertical" });
            return container;
        },
        toolbarItems: [{
            widget: "dxButton", toolbar: "bottom", location: "center",
            options: {
                width: "92px", height: "auto", text: "Bỏ qua", type: "default", stylingMode: "outlined",
                onClick: function () {
                    inputDateTimePopup.hide();
                    $("#input-date-time-popup").html("");
                }
            }
        }, {
            widget: "dxButton", toolbar: "bottom", location: "center",
            options: {
                width: "92px", height: "auto", text: "Lưu", type: "default", stylingMode: "contained", onClick: function () {
                    if (e.updateInputDateTime != undefined)
                        e.updateInputDateTime();
                    else
                        updateInputDateTime(e.updateDateTimeUrl);
                }
            }
        }]
    }).dxPopup("instance");

    inputDateTimePopup.show();
}

function updateInputDateTime(updateDateTimeUrl) {
    inputDateTimeValues.date = $("#input-date-time-popup-date-box").dxDateBox("instance").option("value").toISOString();
    inputDateTimeValues.time = $("#input-date-time-popup-time-box").dxDateBox("instance").option("text");
    let url = updateDateTimeUrl ?? editDateTimeUrl;
    console.log("updateInputDateTime", url, inputDateTimeValues);
    $.ajax({
        url: url, method: "POST", "data": inputDateTimeValues,
        success: function (result) {
            inputDateTimePopup.hide();
            $("#input-date-time-popup").html("");
            reloadData();
        },
        error: handleAjaxError
    });
    return true;
}

function appendButton(e) {
    console.log("appendButton", e);
    const $button = appendControlDiv(e);
    $button.dxButton({
        text: e.text,
        width: e.width,
        elementAttr: e.elementAttr,
        type: e.type ?? "default",
        stylingMode: e.style ?? "contained",
        icon: e.icon,
        disabled: e.disabled ?? false,
        onClick: e.onClick
    });

    adjustButtonIconIfNeeded(e, $button);

    return $button.dxButton("instance");
}

function adjustButtonIconIfNeeded(e, $button) {
    if (e.icon != undefined && !e.icon.startsWith("dx-") && !e.icon.startsWith("bi")) {
        const buttonIcon = $button.find(".dx-button-content i");
        console.log("buttonIcon", buttonIcon);
        buttonIcon.removeClass(`dx-icon dx-icon-${e.icon}`);
        buttonIcon.addClass(e.icon);
    }
}

function appendControlDiv(e) {
    normalizeIdParam(e);

    const div = $(`<div id="${e.id}" ${e.fill ? "class='flex-fill'" : ""}>`);

    normalizeContainerParam(e);
    e.container.append(div);

    normalizeWidthHeightParam(e);

    return div;
}

function appendSaveButton(e) {
    if (e.action == undefined)
        e.action = "save";
        
    normalizeButtonParam(e);

    return appendButton(e);
}

function createUndoButton(width, style) {
    if (style == undefined)
        style = "outlined";

    return appendButton({ id: "#undo-button", text: "Bỏ qua", width: width, style: style, icon: "undo", onClick: undo });
}

function createGridTopAddButton(buttonId, gridId, onClickFunc) {
    if (buttonId == undefined)
        buttonId = "#grid-top-add-button";

    if (gridId == undefined)
        gridId = "#main-grid";

    if (onClickFunc == undefined) {
        onClickFunc = function () {
            $(gridId).dxDataGrid("addRow");
        };
    }

    return appendButton(buttonId, "Thêm", "auto", "contained", "bi bi-plus", onClickFunc);
}

function createBottomButtonsDiv() {
    return $(`<div id="bottom-buttons" class="pt-4 text-center d-flex justify-content-center gap-3">`);
}

function createGridTopButtonsDiv() {
    return $(`<div id="grid-top-buttons" class="pb-3 text-end d-flex justify-content-end gap-3">`);
}

function undo() {
    reloadData();
}

function reloadData() {
    if (mainList != undefined) {
        reloadList();
    } else {
        let grid = $("#main-grid").dxDataGrid("instance");
        if (grid.hasEditData())
            grid.cancelEditData();

        grid.refresh();
    }
}

function appendUndoSaveButtonsToGrid(gridId) {
    const undoButton = appendButtonToGrid({ gridId: gridId, level: 2, action: "undo", fill: true, onClick: undo });
    const saveButton = appendButtonToGrid({ gridId: gridId, level: 2, action: "save", fill: true, onClick: save });
    return { undoButton: undoButton, saveButton: saveButton };
}

function appendSaveButtonToGrid(e) {
    if (e == undefined)
        e = {};

    if (e.action == undefined)
        e.action = "save";

    if (e.level == undefined)
        e.level = 2;

    if (e.width == undefined)
        e.width = "50%";

    return appendButtonToGrid(e);
}

function appendTopAddButtonToGrid(e) {
    if (e == undefined)
        e = {};

    if (e.action == undefined)
        e.action = "add";

    if (e.position == undefined)
        e.position = "top";

    return appendButtonToGrid(e);
}

function appendBottomAddButtonToGrid(e) {
    if (e == undefined)
        e = {};

    if (e.action == undefined)
        e.action = "add";

    if (e.position == undefined)
        e.position = "bottom";

    return appendButtonToGrid(e);
}

function gridButtonContainer(e) {
    setupGridButtonParam(e);

    let container = $(`#${e.containerId}`);
    if (container.length === 0) {
        const padding = (e.position == "bottom" ? "pt" : "pb") + "-" + (e.level * 2);
        container = $(`<div id="${e.containerId}" class="${padding} text-${e.align} d-flex justify-content-${e.align} gap-3">`);
        if (e.position == "bottom")
            $(`#${e.gridId}`).first().append(container);
        else
            $(`#${e.gridId}`).first().prepend(container);
    }
    return container;
}

function normalizeButtonParam(e) {
    // if (e.action == undefined)
    //     e.action = "add";

    if (e.idPrefix == undefined)
        e.idPrefix = e.action;

    if (e.idPostfix == undefined)
        e.idPostfix = "button";

    if (e.style == undefined) {
        if (e.action == "undo" || e.action == "delete")
            e.style = "outlined";
        else if (e.level == 1 && e.position == "bottom")
            e.style = "text";
        else
            e.style = "contained";
    }

    if (e.icon == undefined) {
        if (e.action == "save") {
            e.icon = "bi bi-download";
        } else if (e.action == "add") {
            e.icon = (e.style == "contained" ? "bi bi-plus" : "bi bi-plus-circle-fill");
        } else if (e.action == "undo") {
            e.icon = "undo";
        } else if (e.action == "delete") {
            e.icon = "bi bi-trash";
        }
    }

    if (e.text == undefined) {
        if (e.action == "save") {
            e.text = "Lưu";
        } else if (e.action == "add") {
            e.text = "Thêm";
        } else if (e.action == "undo") {
            e.text = "Bỏ qua";
        } else if (e.action == "delete") {
            e.text = "Xóa";
        }
    }

    if (e.type == undefined) {
        if (e.action == "delete") {
            e.type = "danger";
        } else {
            e.type = "default";
        }
    }

    if (e.onClick == null) {
        if (e.action == "save") {
            e.onClick = save;
        }
    }
} 

function setupGridButtonParam(e) {
    if (e.gridId == undefined)
        e.gridId = "main-grid";

    if (e.level == undefined)
        e.level = 1;

    if (e.position == undefined)
        e.position = "bottom";

    if (e.containerId == undefined)
        e.containerId = `${e.gridId}-${e.position}-buttons${e.level}`;

    normalizeButtonParam(e);

    if (e.id == undefined)
        e.id = `${e.containerId}-${e.action}`;

    if (e.align == undefined)
        e.align = (e.level == 1 ? "end" : "center");

    if (e.width == undefined)
        e.width = "auto";

    if (e.height == undefined)
        e.height = "2rem";

    if (e.action == "add" && e.onClick == undefined) {
        e.onClick = function () {
            $(`#${e.gridId}`).dxDataGrid("addRow");
        };
    }
}

function appendButtonToGrid(e) {
    const container = gridButtonContainer(e);
    // const cssClass = (e.fill ? "flex-fill" : "")
    // container.append($(`<div id="${e.id}" class="${cssClass}">`));
    e.container = container;
    return appendButton(e);
}

var saveUrl = '@Url.Action("SaveItems", "Item")';
var dataRowKeyFields = ["Id"];
var dataRowKeyParamNames = ["Id"];
var dataRowDateFields = [];

function checkSameRowDataKeys(rowData1, rowData2) {
    console.log("rowData1", rowData1, "rowData2", rowData2);
    for (keyField of dataRowKeyFields) {
        console.log("keyField", keyField, "key1", rowData1[keyField], "key2", rowData2[keyField]);
        if (rowData1[keyField] != rowData2[keyField])
            return false;
    }
    return true;
}

function save() {
    let grid = $("#main-grid").dxDataGrid("instance");
    const hasNameColumn = grid.columnOption("Name") !== undefined;

    const editedRows = grid.option("editing.changes").filter(i => i.type == "update").map(i => i.key);
    console.log("editedRows", editedRows);

    var details = []
    let rows = grid.getVisibleRows();
    console.log(rows);
    for (const row of rows) {
        if (row.rowType == "data" && (row.isNewRow || editedRows.find(i => checkSameRowDataKeys(i, row.data)) != undefined)) {
            if (hasNameColumn && (row.data.Name == undefined || row.data.Name == null || row.data.Name == "")) {
                DevExpress.ui.dialog.alert(`Hãy nhập vào đầy đủ Tên.`, "Cảnh báo");
                return;
            }

            if (typeof checkRowDataBeforeSaving === "function" && !checkRowDataBeforeSaving(row.data))
                return;

            if (typeof allowToSaveRowData === "function" && !allowToSaveRowData(row.data))
                continue;

            for (const dateField of dataRowDateFields) {
                console.log("save dateField", row.data[dateField]);
                if (row.data[dateField] instanceof Date)
                    row.data[dateField] = row.data[dateField].toISOString(); // To send to API param correctly
            }

            if (typeof prepareRowDataBeforeSaving === "function")
                prepareRowDataBeforeSaving(row.data);

            details.push(row.data);
        }
    }
    console.log("details", details);

    if (details.length == 0) {
        DevExpress.ui.dialog.alert("Hãy chỉnh sửa dữ liệu trước khi lưu.", "Cảnh báo");
        return;
    }

    DevExpress.ui.dialog.confirm("<i>Bạn có chắc chắn lưu dữ liệu?</i>", "Xác nhận").then(function (dialogResult) {
        if (dialogResult) {
            $.ajax({
                url: saveUrl,
                method: "POST",
                data: { data: details },
                success: function (result) {
                    // DevExpress.ui.dialog.alert("Đã lưu dữ liệu.", "Thông báo").then(function(dialogResult) {
                    if (typeof doAfterSaving === "function")
                        doAfterSaving();
                    else if (goBackAfterSaving)
                        location.href = goBackUrl;
                    else
                        reloadData();
                    // });
                },
                error: handleAjaxError
            });
        }
    });
}

const detailArrowIcon = "bi bi-arrow-right-circle-fill";

function stockItemTableCellTemplate(container, options) {
    let itemType = options.data.ItemGroup;
    let cssColor = cssColorForItemType(itemType);
    let cssClass = "";
    let text = options.text;

    if (options.column.dataField == "ItemName" || options.column.dataField == "Name") {
        let iconText = dotSymbolHtml(cssColor); // •
        text = `${iconText}<a class='text-link' href='/stockcard?item=${options.data.Item}&date=${selectedDate.getTime()}'>${text}</a>`;
    }

    let html = `<div class='${cssClass}'>${text}</div>`
    container.html(html);
}

function dotSymbolHtml(cssColor) {
    return `<span class='${cssColor} me-1 dot-symbol'>●</span>`;
}

// Extend the Number prototype safely
if (!Number.prototype.format) {
    Object.defineProperty(Number.prototype, 'format', {
        value: function (mask) {
            // Check if mask specifically targets the '#,#00' behavior
            if (mask === '#,#00') {
                return new Intl.NumberFormat('en-US', {
                    minimumIntegerDigits: 1,
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                }).format(this);
            }
            if (mask === '#,#00.00') {
                return new Intl.NumberFormat('en-US', {
                    minimumIntegerDigits: 1,
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }).format(this);
            }

            // Fallback default formatting for other masks
            return this.toLocaleString();
        },
        enumerable: false, // Keeps it hidden from for...in loops
        configurable: true,
        writable: true
    });
}

function expandFirstTableGroup(tableId) {
    const grid = $(tableId ?? "#main-grid").dxDataGrid("instance");
    let rows = grid.getVisibleRows();

    const firstGroupRow = rows.find(row => row.rowType === "group");
    // console.log("firstGroupRow", firstGroupRow);

    if (firstGroupRow != undefined) {
        const firstGroupKey = firstGroupRow.key;
        // console.log("firstGroupRowKey", firstGroupKey);
        grid.expandRow(firstGroupKey);
    }
}

var fixedRightColumnField = "Value";

function onCellPreparedGroupFixedRightColumn(e) {
    if (e.rowType === 'group') {
        if (e.column.dataField === fixedRightColumnField) {
            const value = e.row.data.aggregates[0];
            e.cellElement.text(value.format("#,#00"));
        }
    }
}

function groupCellTemplateTextOnly(container, options) {
    // console.log("groupCellTemplate options", options);
    const groupContent = $(`<div class='d-flex align-items-center ms-3'>${options.text}</div>`)
    container.append(groupContent);
}

function addDateOverlay(e, dateDiv) {
    const div = $(`<div class="date-overlay-layer">`);
    dateDiv.append(div);

    const dateBox = dateDiv.dxDateBox("instance");
    const date = dateBox.option("value");
    div.html(`<div>${date.ddMMyyyy()}</div>`);

    dateBox.option("onValueChanged", function (ee) {
        $(`#${e.id} .date-overlay-layer`).html(`<div>${ee.value.ddMMyyyy()}</div>`);

        if (typeof e.onValueChanged === "function") {
            e.onValueChanged(ee);
        }
    });
}

// containerId, idPrefix, dateWidth, timeWidth, height, onDateChanged
function appendDateTimeFields(e) {
    const div = appendFlexContainer(e);
    const dateBox = appendDateField({ container: div, value: e.date, idPrefix: e.idPrefix, width: (e.dateWidth ?? e.width), height: e.height, disabled: e.disabled, onValueChanged: e.onDateChanged });
    const timeBox = appendTimeField({ container: div, value: e.time, idPrefix: e.idPrefix, width: (e.timeWidth ?? e.width), height: e.height, disabled: e.disabled, onValueChanged: e.onTimeChanged });
    return { dateBox: dateBox, timeBox: timeBox };
}

function appendDateNumberFields(e) {
    const div = appendFlexContainer(e);
    const dateBox = appendDateField({ container: div, value: e.date, idPrefix: e.idPrefix, width: (e.dateWidth ?? e.width), height: e.height, disabled: e.disabled, onValueChanged: e.onDateChanged });
    const numberBox = appendNumberField({ container: div, value: e.value, idPrefix: e.idPrefix, width: (e.numberWidth ?? e.width), height: e.height, disabled: e.disabled, onValueChanged: e.onValueChanged });
    return { dateBox: dateBox, numberBox: numberBox };
}

function appendFlexContainer(e) {
    if (e.direction == undefined)
        e.direction = "horizontal";

    const isVertical = (e.direction == "vertical" || e.direction == "column");
    const flexDirection = (isVertical ? " flex-column" : "");
    const gap = (e.gap != undefined ? ` gap-${e.gap}` : (isVertical ? " gap-1" : " gap-3"));
    const div = $(`<div class="d-flex${flexDirection}${gap}">`);

    normalizeContainerParam(e);
    e.container.append(div);
    return div;
}

function appendDateField(e) {
    console.log("appendDateField", e);
    if (e.title == undefined)
        e.title = "Ngày";

    normalizeContainerParam(e);
    const dataField = appendDataFieldContainer({ container: e.container });

    appendFieldTitle({ container: dataField, title: e.title });

    return appendDateBox({ container: dataField, idPrefix: e.idPrefix, idPostfix: "date-box", width: e.width, height: e.height, disabled: e.disabled, value: e.value, onValueChanged: e.onValueChanged })
}

function appendTimeField(e) {
    if (e.title == undefined)
        e.title = "Giờ";

    normalizeContainerParam(e);
    const dataField = appendDataFieldContainer({ container: e.container });

    appendFieldTitle({ container: dataField, title: e.title })

    return appendTimeBox({ container: dataField, idPrefix: e.idPrefix, idPostfix: "time-box", width: e.width, height: e.height, disabled: e.disabled, value: e.value, onValueChanged: e.onValueChanged })
}

function appendDataFieldContainer(e) {
    normalizeContainerParam(e);
    const div = $(`<div class="data-field">`);
    e.container.append(div);
    return div;
}

function appendFieldTitle(e) {
    normalizeContainerParam(e);
    const text = (e.title != undefined && e.title != "" ? e.title + ":" : "&nbsp;");
    e.container.append($(`<div class="field-title">${text}</div>`));
}

function appendDateBox(e) {
    console.log("appendDateBox", e);
    const div = appendControlDiv(e);
    div.dxDateBox({
        elementAttr: { class: "left-icon-datebox" },
        disabled: e.disabled,
        width: e.width,
        height: e.height ?? "24px",
        inputAttr: { "aria-label": "Date" },
        type: "date",
        value: e.value ?? new Date(),
        displayFormat: "dd/MM/yyyy",
        dropDownOptions: {
            // position: { of: `#${e.id}`, at: "left bottom", my: "left top", offset: "0 2" }
            position: { my: "center", at: "center", of: window }
        }
    });

    const dateBox = div.dxDateBox("instance");
    addDateOverlay(e, div);
    return dateBox;
}

function appendTimeBox(e) {
    console.log("appendTimeBox", e);
    const div = appendControlDiv(e);
    div.dxDateBox({
        disabled: e.disabled,
        width: e.width,
        height: e.height ?? "24px",
        type: "time",
        value: e.value ?? new Date(),
        displayFormat: "HH:mm"
    });
    return div.dxDateBox("instance");
}

function appendSelectField(e) {
    normalizeContainerParam(e);
    const dataField = appendDataFieldContainer({ container: e.container });

    appendFieldTitle({ container: dataField, title: e.title });

    e.container = dataField;
    return appendSelectBox(e);
}

function appendSelectBox(e) {
    normalizeContainerParam(e);
    normalizeDataParam(e);
    normalizeSelectBoxParam(e);
    const div = appendControlDiv(e);

    let options = {
        dataSource: e.dataSource,
        disabled: e.disabled,
        width: e.width,
        height: e.height ?? "24px",
        elementAttr: e.elementAttr,
        displayExpr: e.nameField,
        valueExpr: e.idField,
        value: e.value,
        acceptCustomValue: e.acceptCustomValue ?? false,
        searchEnabled: e.searchEnabled ?? false,
        onFocusIn: e.onFocusIn,
        onValueChanged: (e.acceptCustomValue ? function (ee) { selectControlInputText(ee.element); if (typeof e.onValueChanged === "function") e.onValueChanged(ee); } : e.onValueChanged),
        placeholder: "Chọn...",
        dropDownOptions: {
            width: "300px",
            height: "240px",
            position: {
                of: `#${e.id}`,
                at: "left bottom",
                my: "left top",
                offset: "0 2"
            }
        }
    };
    if (e.hideEditor) {
        options.elementAttr = {
            class: "hide-editor-selectbox" // Custom class for CSS removal of input
        }
        options.showDropDownButton = false;
        options.placeholder = "...";
        options.dropDownOptions.width = "120px";
        options.dropDownOptions.position.at = "right bottom";
        options.dropDownOptions.position.my = "right top";
        // options.fieldTemplate = function(data, container) {
        //     // Create an invisible input or a dummy container for layout
        //     $('<div class="hidden-input">').appendTo(container);
        // }
    }

    div.dxSelectBox(options);
    const selectBox = div.dxSelectBox("instance");
    return selectBox;
}

function appendCheckField(e) {
    normalizeContainerParam(e);
    const dataField = appendDataFieldContainer({ container: e.container });

    appendFieldTitle({ container: dataField, title: e.title ?? "" });

    e.container = dataField;
    return appendCheckBox(e);
}

function appendCheckBox(e) {
    normalizeContainerParam(e);
    const div = appendControlDiv(e);
    div.dxCheckBox({
        disabled: e.disabled,
        value: e.value ?? false,
        width: e.width ?? "auto",
        text: e.text,
        onValueChanged: e.onValueChanged
    });
    const checkBox = div.dxCheckBox("instance");
    return checkBox;
}

function appendTabs(e) {
    normalizeContainerParam(e);
    normalizeDataParam(e);

    if (e.itemTemplate == undefined) {
        e.itemTemplate = function (data, index, element) {
            element.append(data.Name);
        }
    }

    if (e.selectionMode == undefined)
        e.selectionMode = "multiple";

    if (e.width == undefined)
        e.width = "100%"

    if (e.height == undefined)
        e.height = "auto";

    console.log("appendTabs", e);
    const div = appendControlDiv(e);
    div.dxTabs({
        dataSource: e.dataSource,
        width: e.width,
        height: e.height,
        displayExpr: e.nameField,
        valueExpr: e.idField,
        showNavButtons: false,
        itemTemplate: e.itemTemplate,
        selectionMode: e.selectionMode,
        onSelectionChanged: e.onSelectionChanged
    });
}

function appendMaterialTagTabs(e) {
    e.dataSource = DevExpress.data.AspNet.createStore({
        key: "Id",
        loadUrl: "/api/Item/GetItemViews",
        loadMethod: "POST",
        loadParams: { GroupId: 2 },
        onBeforeSend(method, ajaxOptions) {
            ajaxOptions.xhrFields = { withCredentials: true };
        }
    })
    appendTabs(e);
}

function appendNumberField(e) {
    normalizeContainerParam(e);
    const dataField = appendDataFieldContainer({ container: e.container });

    appendFieldTitle({ container: dataField, title: e.title });

    e.container = dataField;
    e.idPostfix = e.idPostfix ?? "number-box";
    return appendNumberBox(e);
}

function appendNumberBox(e) {
    normalizeNumberFormatParam(e);
    console.log("appendNumberBox", e);
    const div = appendControlDiv(e);
    div.dxNumberBox({
        width: e.width, height: (e.height ?? "24px"), format: e.format, min: e.min, max: e.max, value: e.value,
        showSpinButtons: false, elementAttr: { "class": "align-right-numberbox" },
        inputAttr: { "class": e.suffix != undefined ? "has-suffix" : "" },
        onFocusIn: onNumberBoxFocusIn,
        onValueChanged: e.onValueChanged
    });
    if (e.suffix != undefined) {
        div.children(".dx-texteditor-container").append($(`<span class="textbox-suffix">${e.suffix}</span>`));
    }
    return div.dxNumberBox("instance");
}

function appendIconField(e) {
    normalizeContainerParam(e);
    const dataField = appendDataFieldContainer({ container: e.container });

    appendFieldTitle({ container: dataField, title: e.title });

    dataField.append($(`<i class="${e.icon}">`));
}

function appendLabelField(e) {
    normalizeContainerParam(e);
    const dataField = appendDataFieldContainer({ container: e.container });

    appendFieldTitle({ container: dataField, title: e.title });

    const div = $(`<div style='margin-top: 7px;'>`);
    dataField.append(div);
    return div;
}

function appendButtonField(e) {
    normalizeContainerParam(e);
    const dataField = appendDataFieldContainer({ container: e.container });

    appendFieldTitle({ container: dataField, title: e.title });

    let e1 = e;
    e1.container = dataField;

    normalizeButtonParam(e1);

    const div = appendButton(e1);
    return div;
}

function normalizeNumberFormatParam(e) {
    if (e.decimals == undefined)
        e.decimals = 0;

    if (e.format == undefined)
        e.format = (e.decimals == 0 ? "#,##0" : (e.decimals == 1 ? "#,##0.0" : "#,##0.00"));
}

function normalizeDataParam(e) {
    if (e.idField == undefined)
        e.idField = "Id";

    if (e.nameField == undefined)
        e.nameField = "Name";
}

function normalizeIdParam(e) {
    if (e.idPrefix == undefined)
        e.idPrefix = "";

    if (e.idPostfix == undefined)
        e.idPostfix = "dataField";

    if (e.id == undefined)
        e.id = (e.idPrefix != "" ? e.idPrefix + "-" : "") + e.idPostfix;
}

function normalizeContainerParam(e) {
    if (e.container == undefined)
        e.container = $(`#${e.containerId}`);

    if (e.disabled == undefined)
        e.disabled = false;
}

function normalizeWidthHeightParam(e) {
    if (e.width == undefined)
        e.width = "auto";

    if (e.height == undefined)
        e.height = "24px";
}

function normalizeSelectBoxParam(e) {
    if (e.idField == undefined)
        e.idField = "Id";

    if (e.nameField == undefined)
        e.nameField = "Name";

    if (e.acceptCustomValue == undefined) {
        e.acceptCustomValue = false;
    } else if (e.acceptCustomValue && e.onFocusIn == undefined) {
        e.onFocusIn = function (e) {
            selectControlInputText(e.element);
        }
    }
}

function selectControlInputText(element) {
    element.find("input.dx-texteditor-input").select();
}

function subLineHeaderCellTemplate(container, options) {
    const texts = options.column.caption.split("\n");
    console.log("subLineHeaderCellTemplate", texts);
    container.html(`${texts[0]}<div style="font-size:0.9rem">${texts[1]}</div>`);
}

function addTabList(containerId, tabId, texts, selectedTabIndex, tabItemClickedFunc) {
    console.log("addTabList", texts);
    const tabDiv = $(`<ul id="${tabId}" class="nav nav-justified">`);
    $(`#${containerId}`).append(tabDiv);
    for (var i = 0; i < texts.length; i++) {
        console.log("addTabList", i, texts[i]);
        const tabItem = $(`<li class="nav-item">`);
        tabDiv.append(tabItem);
        const tabLink = $(`<a class="nav-link" href="#">${texts[i]}</a>`);
        tabItem.append(tabLink);
        const childIndex = i + 1;
        tabLink.on("click", function (e) {
            console.log("tabItemClicked1");
            e.preventDefault();
            $(`#${tabId} .nav-link`).removeClass("active");
            $(`#${tabId} li:nth-child(${childIndex}) .nav-link`).addClass("active");
            tabItemClickedFunc(childIndex - 1);
        });
    }
    setSelectedTabIndex(tabId, selectedTabIndex);
}

function getSelectedTabIndex(tabId) {
    const items = $(`#${tabId}`).children();
    console.log("getSelectedTabIndex", items);
    for (var i = 0; i < items.length; i++) {
        if (items[i].children().first().hasClass("active"))
            return i;
    }
    return 0;
}

function setSelectedTabIndex(tabId, index) {
    $(`#${tabId} .nav-link`).removeClass("active");
    const childIndex = index + 1;
    $(`#${tabId} > :nth-child(${childIndex}) .nav-link`).trigger("click");
}

function isEmpty(text) {
    return text == undefined || text == null || text == "";
}

function checkMinLength(text, minLength) {
    return text != undefined && text != null && text.length >= minLength;
}

function today() {
    const now = new Date();
    return now.getDateWithoutTime();
}

function loadControlDataSource(control, url, params) {
    $.ajax({
        url: url,
        method: "POST",
        data: params,
        success: function (result) {
            console.log("loadDataFromServer", result)
            control.option("dataSource", result);
        },
        error: function (xhr, status, error) {
            console.log("xhr", xhr, "status", status, "error", error);
            // DevExpress.ui.dialog.alert("Có lỗi xảy ra. Vui lòng thử lại sau.", "Cảnh báo");
        }
    });
}

function getGridSelectedRowData(grid) {
    var items = [];
    let rows = grid.getVisibleRows();
    for (const row of rows) {
        if (row.rowType == "data" && row.data.Selected) {
            items.push(row.data);
        }
    }
    console.log("grid selected rows", items);
    return items;
}

function handleAjaxError (xhr, status, error) {
    console.log("xhr", xhr, "responseText", xhr.responseText, "status", status, "error", error);
    const errorMessage = (xhr.responseText != undefined ? xhr.responseText : "Có lỗi xảy ra. Vui lòng thử lại sau.");
    DevExpress.ui.dialog.alert(errorMessage, "Cảnh báo");
}

// ===== Date Range Control ================================================

var dateRangeControl = {
    fromDate: new Date(),
    toDate: new Date(),
    dateChanging: false,
    options: [{ Id: 0, Name: "Hôm nay" }, { Id: 1, Name: "<< Ngày trước" }, { Id: 2, Name: ">> Ngày sau" }, { Id: 3, Name: "Tuần hiện tại" }, { Id: 4, Name: "<< Tuần trước" }, { Id: 5, Name: ">> Tuần sau" }, { Id: 6, Name: "Tháng hiện tại" }, { Id: 7, Name: "<< Tháng trước" }, { Id: 8, Name: ">> Tháng sau" }, { Id: 9, Name: "Năm hiện tại" }, { Id: 10, Name: "<< Năm trước" }, { Id: 11, Name: ">> Năm sau" }],
    setValues: function (date1, date2) {
        console.log("dateRangeControl - setValues", date1, date2);
        this.dateChanging = true;
        this.fromDateBox?.option("value", date1);
        this.toDateBox?.option("value", date2);
        this.dateChanging = false;
        dateRangeControl.onValueChanged();
    },
    onValueChanged: onDateRangeValueChanged
};

function onDateRangeValueChanged() {

}

function appendDateRangeControl(e) {
    if (e.gap == undefined)
        e.gap = 1;

    const div = appendFlexContainer(e);

    const dateWidth = (e.dateWidth ?? e.width) ?? "9rem";

    dateRangeControl.fromDateBox = appendDateField({ container: div, idPrefix: "date-range-from", title: "Từ ngày", width: dateWidth, height: e.height, disabled: e.disabled, value: dateRangeControl.fromDate, onValueChanged: onDateRangeFromValueChanged });

    dateRangeControl.toDateBox = appendDateField({ container: div, idPrefix: "date-range-to", title: "Đến ngày", width: dateWidth, height: e.height, disabled: e.disabled, value: dateRangeControl.toDate, onValueChanged: onDateRangeToValueChanged });

    dateRangeControl.optionsSelectBox = appendSelectField({ Id: "date-range-options-select-box", container: div, width: "30px", height: e.height, hideEditor: true, dataSource: dateRangeControl.options, onValueChanged: onDateRangeOptionChanged });

    dateRangeControl.onValueChanged = e.onValueChanged;
}

function onDateRangeFromValueChanged(e) {
    console.log("onDateRangeFromValueChanged", e);
    dateRangeControl.fromDate = e.value;

    if (e.value > dateRangeControl.toDate)
        dateRangeControl.toDateBox.option("value", e.value);
    else if (!dateRangeControl.dateChanging)
        dateRangeControl.onValueChanged();
}

function onDateRangeToValueChanged(e) {
    console.log("onDateRangeToValueChanged", e);
    dateRangeControl.toDate = e.value;

    if (e.value < dateRangeControl.fromDate)
        dateRangeControl.fromDateBox.option("value", e.value);
    else if (!dateRangeControl.dateChanging)
        dateRangeControl.onValueChanged();

}

function onDateRangeOptionChanged(e) {
    // console.log("onDateRangeOptionChanged", e);
    if (e.value == 0) {
        const date = new Date();
        dateRangeControl.setValues(date, date);
    } if (e.value == 1) {
        const date = dateRangeControl.fromDate.addDays(-1);
        dateRangeControl.toDateBox.option("value", date);
    } else if (e.value == 2) {
        dateRangeControl.fromDateBox.option("value", dateRangeControl.toDate.addDays(1));

    } else if (e.value == 3) { // Current week
        let fromDate = new Date();
        let dayOfWeek = fromDate.getDay(); // 0 (Sunday) to 6 (Saturday)
        fromDate = fromDate.addDays(-dayOfWeek);
        const toDate = fromDate.addDays(6);
        dateRangeControl.setValues(fromDate, toDate);

    } else if (e.value == 4) { // Previous week
        let toDate = dateRangeControl.fromDate;
        let dayOfWeek = toDate.getDay(); // 0 (Sunday) to 6 (Saturday)
        toDate = toDate.addDays(-dayOfWeek - 1);
        const fromDate = toDate.addDays(-6);
        dateRangeControl.setValues(fromDate, toDate);

    } else if (e.value == 5) { // Next week
        let toDate = dateRangeControl.toDate;
        let dayOfWeek = toDate.getDay(); // 0 (Sunday) to 6 (Saturday)
        toDate = toDate.addDays(-dayOfWeek + 13);
        const fromDate = toDate.addDays(-6);
        dateRangeControl.setValues(fromDate, toDate);

    } else if (e.value == 6) { // Current month
        const fromDate = (new Date()).firstDateOfMonth();
        const toDate = fromDate.endDateOfMonth();
        dateRangeControl.setValues(fromDate, toDate);

    } else if (e.value == 7) { // Previous month
        const toDate = dateRangeControl.fromDate.firstDateOfMonth().addDays(-1);
        const fromDate = toDate.firstDateOfMonth();
        dateRangeControl.setValues(fromDate, toDate);

    } else if (e.value == 8) { // Next month
        const fromDate = dateRangeControl.toDate.endDateOfMonth().addDays(1);
        const toDate = fromDate.endDateOfMonth();
        dateRangeControl.setValues(fromDate, toDate);

    } else if (e.value == 9) { // Current year
        const fromDate = (new Date()).firstDateOfYear();
        const toDate = fromDate.endDateOfYear();
        dateRangeControl.setValues(fromDate, toDate);

    } else if (e.value == 10) { // Previous year
        const toDate = dateRangeControl.fromDate.firstDateOfYear().addDays(-1);
        const fromDate = toDate.firstDateOfYear();
        dateRangeControl.setValues(fromDate, toDate);

    } else if (e.value == 11) { // Next year
        const fromDate = dateRangeControl.toDate.endDateOfYear().addDays(1);
        const toDate = fromDate.endDateOfYear();
        dateRangeControl.setValues(fromDate, toDate);

    }
    dateRangeControl.optionsSelectBox.option("value", null);
}

function showPanel(e) {
    let panel = $(e.id);
    console.log("showPanel ", panel);
    if (panel.length > 0) {
        panel.remove();
    }

    panel = $(`<div id="${e.id}" class="panel"></div>`).appendTo($("body"));
    if (e.noAnimation ?? false)
        panel.addClass("no-animation");

    const isCenter = (e.position == "center");
    if (isCenter) {
        panel.addClass("panel-center");
    }

    const panelContent = $(`<div class="panel-content">`).appendTo(panel);

    if (!isCenter) {
        $(`<div class="panel-bar">`).appendTo(panelContent);
    }
    const panelHeader = $(`<div class="panel-header">`).appendTo(panelContent);
    $(`<div class="panel-title">`).appendTo(panelHeader).text(e.title);
    $(`<i class="icon-x panel-close pointer" onclick="closePanel()">`).appendTo(panelHeader);

    const panelBody = $(`<div class="panel-body">`).appendTo(panelContent);
    panelBody.css("padding", e.bodyPadding ?? "0 16px");

    const panelFooter = $(`<div class="panel-footer">`).appendTo(panelContent);
    const $leftButton = $(`<div id="${e.id}-left-button" class='panel-left-button'>`).appendTo(panelFooter);
    const $rightButton = $(`<div id="${e.id}-right-button" class='panel-right-button'>`).appendTo(panelFooter);

    const leftButton = $leftButton.dxButton({ text: e.leftButtonTitle ?? "Bỏ qua", stylingMode: "outlined", type: "default", height: "30px", onClick: e.onLeftButtonClick ?? closePanel }).dxButton("instance");
    panel.data('left-button', leftButton);

    const rightButton = $rightButton.dxButton({ text: "Áp dụng", stylingMode: "contained", type: "default", height: "30px", onClick: e.onRightButtonClick ?? closePanel }).dxButton("instance");
    panel.data('right-button', rightButton);

    return panel;
}

function closePanel() {
    let panels = $(".panel");
    if (panels.length > 0) {
        panels.last().remove();
    }
}

var inputPanelConfig = {};
function showInputPanel(e) {
    if (e.id == undefined)
        e.id = "input-panel";

    if (e.position == undefined)
        e.position = "center";

    if (e.onRightButtonClick == undefined) {
        e.onRightButtonClick = applyInputPanel
    }

    const panel = showPanel(e);
    const container = $(panel.find(".panel-body")[0]);

    console.log("showInputPanel", e.fields);

    for (const field of e.fields) {
        const controlId = `${e.id}-${field.id}`;
        if (field.type == "select") {
            console.log("field type select", field.values);
            field.control = appendSelectField({
                id: controlId, container: container, title: field.title, elementAttr: { class: "no-border-box" },
                dataSource: field.values, value: field.value,
                onValueChanged: function (ee) {
                    console.log("field onValueChanged", field);
                    const selectedItem = ee.component.option("selectedItem");
                    if (field.otherFieldsMap != undefined) {
                        for (const [otherFieldId, attributeName] of Object.entries(field.otherFieldsMap)) {
                            console.log(otherFieldId, attributeName);
                            const otherField = inputPanelConfig.fields.find(f => f.id == otherFieldId);
                            otherField.control.option("value", selectedItem[attributeName]);
                        }
                    }
                }
            });
        } else if (field.type == "number") {
            field.control = appendNumberField({
                id: controlId, container: container, title: field.title, value: field.value, height: "36px", format: field.format, decimals: field.decimals,
            });
        }
    }
    inputPanelConfig = e;
    return panel;
}

function applyInputPanel() {
    for (const field of inputPanelConfig.fields) {
        let controlId = `${inputPanelConfig.id}-${field.id}`;
        console.log("onRightButtonClick field", field);
        let value = field.control.option("value");
        const isSelect = (field.type == "select");
        const isNumber = (field.type == "number");
        if (value == undefined || value == null) {
            const action = (isSelect ? "chọn" : "nhập")
            DevExpress.ui.dialog.alert(`Hãy ${action} ${field.title}`, "Cảnh báo");
            return;
        }
        if (isNumber && field.minValue != undefined && value < field.minValue) {
            DevExpress.ui.dialog.alert(`Hãy nhập ${field.title} >= ${field.minValue}`, "Cảnh báo");
            return;
        }
        field.value = value;
    }
    console.log("onRightButtonClick", inputPanelConfig);
    inputPanelConfig.onValueChanged(inputPanelConfig);
    closePanel();
}

function showDateRangePanel(e) {
    const panel = showPanel({
        id: "date-range-panel", title: "Khoảng thời gian", leftButtonTitle: "Đặt lại",
        onLeftButtonClick: resetDateRange, onRightButtonClick: applyDateRange
    });

    dateRangeControl.setValues(dateRangeBox.fromDate, dateRangeBox.toDate);

    const $panelBody = $(panel.find(".panel-body")[0]);
    const dateRangeFromTo = $(`<div id="date-range-from-to">`).appendTo($panelBody);

    dateRangeControl.fromDateBox = appendDateField({ container: dateRangeFromTo, idPrefix: "date-range-from", title: "Từ ngày", height: "30px", value: dateRangeBox.fromDate, onValueChanged: onDateRangeFromValueChanged });

    dateRangeControl.toDateBox = appendDateField({ container: dateRangeFromTo, idPrefix: "date-range-to", title: "Đến ngày", height: "30px", value: dateRangeBox.toDate, onValueChanged: onDateRangeToValueChanged });

    const $options = $(`<div class='grid-2x2'>`).appendTo($panelBody);

    addDateOptions($options, "day", "Ngày");
    addDateOptions($options, "week", "Tuần");
    addDateOptions($options, "month", "Tháng");
    addDateOptions($options, "year", "Năm");

    return panel;
};

function addDateOptions($container, dateComponent, title) {
    let $option = $(`<div id="${dateComponent}-options" class="round-tag bg-border-light-gray py-2">`).appendTo($container);

    $(`<div>`)
        .appendTo($option)
        .createButton({
            text: "", stylingMode: "text", type: "default", icon: "icon-chevron-left", width: "40px",
            elementAttr: { class: "icon-no-padding" },
            onClick: function () {
                dateOptionClicked(`${dateComponent}`, 0);
            }
        });

    $(`<div>`)
        .appendTo($option)
        .createButton({
            text: `${title} hiện tại`, stylingMode: "text", type: "default",
            elementAttr: { class: "flex-fill" },
            onClick: function () {
                dateOptionClicked(`${dateComponent}`, 1);
            }
        });

    $(`<div>`)
        .appendTo($option)
        .createButton({
            text: ``, stylingMode: "text", type: "default", icon: "icon-chevron-right", width: "40px",
            elementAttr: { class: "icon-no-padding" },
            onClick: function () {
                dateOptionClicked(`${dateComponent}`, 2);
            }
        });
    //flex-fill-equal
}

function showFilterPanel(e) {
    let filterPanel = showPanel({
        id: "filter-panel", title: "Bộ lọc", leftButtonTitle: "Đặt lại",
        onLeftButtonClick: resetFilter, onRightButtonClick: applyFilter
    });

    // $("#filter-field-search-0").dxTextBox({ placeholder: "Tìm khách hàng", showClearButton: true, height: "30px",
    //     buttons: [{ name: "search", location: "before", options: { icon: "search", stylingMode: "text" } }] });

    let filterPanelBody = $(filterPanel.find(".panel-body")[0]);
    let popupFilters = getPopupFilters();

    for (var i = 0; i < popupFilters.length; i++) {
        let filter = popupFilters[i];
        let divFieldTitle = $(`<div id="filter-field-title-${i}" class="filter-field-title">${filter.Title}<span class="filter-field-selected-count">${filter.SelectedValues.length}</span></div>`).appendTo(filterPanelBody);

        let divList = $(`<div id="filter-field-list-${filter.Name}" class="filter-field-list"></div>`).appendTo(filterPanelBody);
        let listConfigs = {
            dataSource: new DevExpress.data.DataSource({
                store: new DevExpress.data.ArrayStore({
                    key: 'Id',
                    data: filter.Values,
                }),
            }),
            searchEnabled: filter.SearchEnabled ?? false,
            searchExpr: 'Name',
            displayExpr: 'Name',
            showSelectionControls: true,
            selectAllText: "Tất cả",
            selectionMode: 'all',
            selectByClick: true,
            selectedItemKeys: filter.SelectedValues,
            onSelectionChanged() {
                let count = divList.dxList("instance").option("selectedItemKeys").length;
                divFieldTitle.find("span.filter-field-selected-count").text(count);
            }
        }

        if (filter.Values.length >= 5) {
            listConfigs.height = 300;
        }

        const listWidget = divList.dxList(listConfigs).dxList('instance');

        divList.find(".dx-placeholder").attr("data-dx_placeholder", "Tìm " + filter.Title.toLowerCase());
    }

    filterPanelBody.find("dx-list-search").css("height", "30px");

    return filterPanel;
};

function getPopupFilters() {
    return dataViewConfig.filters.filter(f => !isExternalFilter(f));
}

function isExternalFilter(filter) {
    return filter.displayAsTabs ?? false;
}

function dateOptionClicked(dateComponent, ordinal) {
    console.log("dateOptionClick", dateComponent, ordinal);

    let isPrevious = ordinal == 0;
    let isNext = ordinal == 2;

    if (dateComponent == "day") {
        if (isPrevious) {
            const date = dateRangeControl.fromDate.addDays(-1);
            dateRangeControl.toDateBox.option("value", date);
        } else if (isNext) {
            dateRangeControl.fromDateBox.option("value", dateRangeControl.toDate.addDays(1));
        } else {
            const date = new Date();
            dateRangeControl.setValues(date, date);
        }
    } else if (dateComponent == "week") {
        if (isPrevious) { // Previous week
            let toDate = dateRangeControl.fromDate;
            let dayOfWeek = toDate.getDay(); // 0 (Sunday) to 6 (Saturday)
            toDate = toDate.addDays(-dayOfWeek - 1);
            const fromDate = toDate.addDays(-6);
            dateRangeControl.setValues(fromDate, toDate);
        } else if (isNext) { // Next week
            let toDate = dateRangeControl.toDate;
            let dayOfWeek = toDate.getDay(); // 0 (Sunday) to 6 (Saturday)
            toDate = toDate.addDays(-dayOfWeek + 13);
            const fromDate = toDate.addDays(-6);
            dateRangeControl.setValues(fromDate, toDate);
        } else { // Current week
            let fromDate = new Date();
            let dayOfWeek = fromDate.getDay(); // 0 (Sunday) to 6 (Saturday)
            fromDate = fromDate.addDays(-dayOfWeek);
            const toDate = fromDate.addDays(6);
            dateRangeControl.setValues(fromDate, toDate);
        }
    } else if (dateComponent == "month") {
        if (isPrevious) { // Previous month
            const toDate = dateRangeControl.fromDate.firstDateOfMonth().addDays(-1);
            const fromDate = toDate.firstDateOfMonth();
            dateRangeControl.setValues(fromDate, toDate);
        } else if (isNext) { // Next month
            const fromDate = dateRangeControl.toDate.endDateOfMonth().addDays(1);
            const toDate = fromDate.endDateOfMonth();
            dateRangeControl.setValues(fromDate, toDate);
        } else { // Current month
            const fromDate = (new Date()).firstDateOfMonth();
            const toDate = fromDate.endDateOfMonth();
            dateRangeControl.setValues(fromDate, toDate);
        }
    } else {
        if (isPrevious) { // Previous year
            const toDate = dateRangeControl.fromDate.firstDateOfYear().addDays(-1);
            const fromDate = toDate.firstDateOfYear();
            dateRangeControl.setValues(fromDate, toDate);
        } else if (isNext) { // Next year
            const fromDate = dateRangeControl.toDate.endDateOfYear().addDays(1);
            const toDate = fromDate.endDateOfYear();
            dateRangeControl.setValues(fromDate, toDate);
        } else { // Current year
            const fromDate = (new Date()).firstDateOfYear();
            const toDate = fromDate.endDateOfYear();
            dateRangeControl.setValues(fromDate, toDate);
        }
    }

    blink($("#date-range-from-date-box")[0]);
    blink($("#date-range-to-date-box")[0]);
}

function blink(element) {
    const blinkAnimation = element.animate(
        [
            { borderColor: "var(--color-main)" },
            { borderColor: "#ddd" },
        ],
        {
            duration: 500,      // Thời gian 1 nhịp (ms)
            iterations: 1       // Số lần nhấp nháy (dùng Infinity nếu muốn lặp mãi)
        }
    );
    // Có thể dừng bất cứ lúc nào bằng: blinkAnimation.cancel();
}

function closeDateRangePanel() {
    $("#date-range-panel").remove(); //.css("visibility", "hidden");
}

function resetDateRange() {
    // Current month
    const fromDate = (new Date()).firstDateOfMonth();
    const toDate = fromDate.endDateOfMonth();
    dateRangeControl.setValues(fromDate, toDate);
}

function applyDateRange() {
    dateRangeBox.setValues(dateRangeControl.fromDate, dateRangeControl.toDate);
    closeDateRangePanel();
}

function closeFilterPanel() {
    $("#filter-panel").remove();
}

function resetFilter() {
    let popupFilters = getPopupFilters();
    for (var filter of popupFilters) {
        let list = $(`#filter-field-list-${filter.Name}`).dxList("instance");
        list.option("selectedItemKeys", []);
    }
}

function applyFilter() {
    for (var i = 0; i < dataViewConfig.filters.length; i++) {
        let filter = dataViewConfig.filters[i];
        if (!isExternalFilter(filter)) {
            let list = $(`#filter-field-list-${filter.Name}`).dxList("instance");
            filter.SelectedValues = list.option("selectedItemKeys");
            console.log("filter.SelectedValues", filter.SelectedValues);
            dataViewConfig.filters[i] = filter;
        }
    }
    console.log("filters", dataViewConfig.filters);
    updateFilterButton();
    dataViewConfig.onSelectedValuesChanged();
    closeFilterPanel();
}


function updateFilterButton() {
    let filtersSelected = false;
    for (var i = 0; i < dataViewConfig.filters.length; i++) {
        let filter = dataViewConfig.filters[i];
        if (!isExternalFilter(filter) && filter.SelectedValues.length > 0) {
            filtersSelected = true;
            break;
        }
    }
    filterBox.button.option("type", filtersSelected ? "default" : "");
}

$.fn.dateRangeBox = function (options) {
    const fromDate = defaultDateRange.fromDate;
    const toDate = defaultDateRange.toDate;
    let button = this.dxButton({
        text: getDateRangeText(fromDate, toDate), stylingMode: "outlined", height: "30px", icon: "calendar", onClick: showDateRangePanel
    }).dxButton("instance");;

    this.find("i.dx-icon").removeClass("dx-icon dx-icon-calendar").addClass("icon-calendar");

    return {
        button: button, fromDate: fromDate, toDate: toDate,
        setValues: function (from, to) {
            this.fromDate = from;
            dataViewConfig.FromDate = from.toISOString();
            this.toDate = to;
            dataViewConfig.ToDate = to.toISOString();
            this.button.option("text", getDateRangeText(from, to));

            let isDefaultRange = getDateRangeText(from, to) == getDateRangeText(defaultDateRange.fromDate, defaultDateRange.toDate);
            this.button.option("type", isDefaultRange ? "" : "default");

            this.onValueChanged();
        }, onValueChanged: function () { reloadList(); }
    };
};

function getDateRangeText(fromDate, toDate) {
    const fromdd = fromDate.dd();
    const fromMM = fromDate.MM();
    const fromYear = fromDate.getFullYear();
    const todd = toDate.dd();
    const toMM = toDate.MM();
    const toYear = toDate.getFullYear();
    const toDateString = `${todd}/${toMM}/${toYear}`;
    if (fromYear == toYear) {
        if (fromMM == toMM) {
            if (fromdd == todd) {
                return toDateString
            } else {
                return `${fromdd}-${toDateString}`;
            }
        } else {
            return `${fromdd}/${fromMM}-${toDateString}`;
        }
    } else {
        return `${fromdd}/${fromMM}/${fromYear}-${toDateString}`;
    }
}

$.fn.filterBox = function (options) {
    let button = this.dxButton({
        text: "Bộ lọc", icon: "filter", stylingMode: "outlined", height: "30px", onClick: showFilterPanel
    }).dxButton("instance");

    this.find("i.dx-icon").removeClass("dx-icon dx-icon-filter").addClass("icon-filter");

    return {
        button: button,
        setValue: function (value) {
            this.button.option("type", "default");
            this.onValueChanged();
        }, onValueChanged: function () { }
    };
};

$.fn.extend({
    check: function () {
        return this.each(function () {
            this.checked = true;
        });
    },
    uncheck: function () {
        return this.each(function () {
            this.checked = false;
        });
    }
});

function ddMMyyyyFrom(yyyyMMdd) {
    return `${yyyyMMdd.substring(8, 10)}/${yyyyMMdd.substring(5, 7)}/${yyyyMMdd.substring(0, 4)}`;
}

function reloadListKeepScroll(listInstance) {
    // 1. Save current scroll position
    const savedScrollTop = listInstance.scrollTop();

    // 2. Reload the DataSource
    listInstance.getDataSource().reload().done(() => {
        // 3. Restore scroll position after DOM updates
        setTimeout(() => {
            listInstance.scrollTo(savedScrollTop);
        }, 10);
    });
}

function getListItemData(list, id) {
    const grouped = list.option("grouped");
    if (grouped) {
        const groups = list.option("items"); // or listInstance.getDataSource().items()
        for (var group of groups) {
            console.log("group", group);
            const itemData = group.items.find(item => item.Id === id);
            if (itemData != undefined)
                return itemData;
        }
    } else {
        const items = list.option("items"); // or listInstance.getDataSource().items()
        console.log("getListItemData", items);
        const itemData = items.find(item => item.Id === id);
        return itemData;
    }
}

function getListSum(list, field) {
    var total = 0;
    const grouped = list.option("grouped");
    if (grouped) {
        const groups = list.option("items"); // or listInstance.getDataSource().items()
        for (var group of groups) {
            total += group.items.reduce((sum, item) => sum + item[field], 0);
        }
    } else {
        const items = list.option("items"); // or listInstance.getDataSource().items()
        console.log("getListItemData", items);
        total = items.reduce((sum, item) => sum + item[field], 0);
    }
    return total;
}

function getDataSum(items, field) {
    console.log("getDataSum", items, field);
    if (items.length == 0)
        return 0;

    var total = 0;
    if (items[0].items != undefined) {
        for (var group of items) {
            total += group.items.reduce((sum, item) => sum + item[field], 0);
        }
    } else {
        total = items.reduce((sum, item) => sum + item[field], 0);
    }
    return total;
}

function getDataViewConfig() {
    let config = { Filters: dataViewConfig.filters, FromDate: dateRangeBox.fromDate.toISOString(), ToDate: dateRangeBox.toDate.toISOString() };
    console.log("getDataViewConfig", config);
    return config;
}

function appendCreateButtonAtPageTitle(e) {
    $("<div id='page-title-add-button'></div>").appendTo($("#page-title").parent());
    appendTopAddButtonToGrid({
        containerId: "page-title-add-button", text: e.text, onClick: e.onClick ?? function () {
            location.href = e.url;
        }
    });
}

function setupDataView(e) {
    $("html").css("font-size", "var(--default-font-size)");
    $("html, body").css({ "height": "100%", "overflow": "hidden" });
    $("#main-content").css("padding", "0");

    dataViewConfig.Name = e.Name;
    dataViewConfig.filters = e.filters;
    dataViewConfig.extraParams = e.extraParams;
    summaryItems = e.summaryItems;

    const showsDateRangeButton = (e.useDateRange ?? true);
    const showsFilterButton = dataViewConfig.filters.some(filter => !isExternalFilter(filter));
    let pageHeader = $("#page-header");

    if (showsDateRangeButton || showsFilterButton) {
        let divContainer = $(`<div id="data-filter" class="data-filter d-flex gap-3"></div>`).appendTo(pageHeader);
        if (showsDateRangeButton) {
            $(`<div id="date-range-button" class="date-range-button"></div>`).appendTo(divContainer);
            dateRangeBox = $("#date-range-button").dateRangeBox();
        }
        if (showsFilterButton) {
            $(`<div id="filter-button"></div>`).appendTo(divContainer);
            filterBox = $("#filter-button").filterBox();
        }
    }

    if (summaryItems.length > 0) {
        let summarySection = $(`<div class="summary-section"></div>`).appendTo(pageHeader);
        for (var summaryItem of summaryItems) {
            $(`<div class="summary-item">
                <div class="summary-item-title">${summaryItem.title}</div>
                <div id="total-quantity" class="summary-item-value">${summaryItem.unit}</div>
            </div>`).appendTo(summarySection);
        }
    }

    setupDataViewTabs();

    dataViewConfig.headers = e.headers;
    if (dataViewConfig.headers != undefined && dataViewConfig.headers.length > 0) {
        let divHeader = $(`<div class='columns-header mt-3'>`).appendTo(pageHeader);
        for (var i = 0; i < dataViewConfig.headers.length; i++) {
            let header = dataViewConfig.headers[i];
            let divHeaderItem = $(`<div class='d-flex align-items-center'>${header.Title}</div>`);
            if (header.Sortable ?? false) {
                if (header.IsSelected) {
                    $(`<i class='dx-icon-arrow${header.SortDesc ? "down" : "up"} ms-2'></i>`).appendTo(divHeaderItem);
                }
                divHeaderItem = $(`<a id='column-header-${i}' class='text-link' href='#' onClick='toggleHeaderSort(${i})'>`).append(divHeaderItem);
            }
            divHeaderItem.appendTo(divHeader);
        }
        pageHeader.css("padding-bottom", 0);
    }

    $(`<div id="main-list"></div>`).appendTo($("#main-content"));

    setupCommonList(e);
}

function toggleHeaderSort(index) {
    console.log("toggleHeaderSort", index);
    for (var i = 0; i < dataViewConfig.headers.length; i++) {
        let header = dataViewConfig.headers[i];
        if (header.Sortable ?? false) {
            let icon = $(`#column-header-${i} i`);
            icon.removeClass("dx-icon-arrowup");
            icon.removeClass("dx-icon-arrowdown");
            if (i == index) {
                header.SortDesc = !header.SortDesc;
                if (header.SortDesc) {
                    icon.addClass("dx-icon-arrowdown");
                } else {
                    icon.addClass("dx-icon-arrowup");
                }
            }
        }
    }
    reloadList();
}

function setupDataViewTabs() {
    for (var i = 0; i < dataViewConfig.filters.length; i++) {
        let filter = dataViewConfig.filters[i];
        if (filter.displayAsTabs ?? false) {
            let isLightTab = (filter.tabStyle ?? 0) == 1;
            let divTabs = $(`<div id='data-view-tab-${filter.Name}' class='mt-3${isLightTab ? " light-tab" : ""}'></div>`).appendTo($("#page-header"));

            let tabConfig = {
                rtlEnabled: false, selectedIndex: 0, showNavButtons: false,
                dataSource: filter.Values.map(item => ({ id: item.Id, text: item.Name })),
                onSelectionChanged: function (e) {
                    const selectedItems = e.component.option("selectedItemKeys");
                    const selectedIds = selectedItems.map(item => item.id);
                    const filterName = e.element.attr("id").replace("data-view-tab-", "");
                    console.log("currentIndex", e.element, filterName, selectedItems, selectedIds);
                    updateDataViewFilterValues(filterName, selectedIds);
                }
            };

            if (!isLightTab) {
                tabConfig.width = "auto";
            }

            const tabs = divTabs.dxTabs(tabConfig).dxTabs('instance');

            $("#page-header").css({"padding-bottom": "4px"});
        }
    }
}

function updateDataViewFilterValues(filterName, values) {
    for (var i = 0; i < dataViewConfig.filters.length; i++) {
        console.log("updateDataViewFilterValues", dataViewConfig.filters[i].Name, filterName);

        if (dataViewConfig.filters[i].Name === filterName) {
            dataViewConfig.filters[i].SelectedValues = values;
            reloadList();
            break;
        }
    }
}

var getDataViewUrl = "";

function setupCommonList(e) {
    const store = DevExpress.data.AspNet.createStore({
        key: 'Id',
        loadUrl: getDataViewUrl,
        loadMethod: 'POST',
        onBeforeSend: function (method, ajaxOptions) {
            if (method === "load") {
                // console.log("ajaxOptions.data", ajaxOptions.data);
                ajaxOptions.contentType = "application/json";

                let loadOptions = {};
                for (var key of Object.keys(ajaxOptions.data)) {
                    loadOptions[key] = JSON.parse(ajaxOptions.data[key]);
                }

                // console.log("loadOptions", loadOptions);

                // Merge DevExtreme's loadOptions (paging, sorting, filtering) with your complex object
                const payload = {
                    loadOptions: loadOptions,
                    config: dataViewConfig
                };
                // console.log("payload", payload);
                ajaxOptions.data = JSON.stringify(payload);
                // ajaxOptions.data = JSON.stringify(getDataViewConfig());
                // console.log("ajaxOptions.data", ajaxOptions.data);
            }
        },
        onLoaded: function (result) {
            // console.log("onLoaded", result);
            updateTotal(result);
        }
    });

    let dataSourceConfig = {
        store, paginate: false
        // pageSize: 1,
        // sort: 'Date', filter: ['UnitPrice', '>', 15],
    };

    let groupConfig = e.group ?? { selector: 'Date', desc: true };
    const hasGroup = Object.keys(groupConfig).length > 0;
    if (hasGroup)
        dataSourceConfig.group = groupConfig;

    let sortConfig = e.sort ?? { selector: "Time", desc: true };
    if (Object.keys(sortConfig).length > 0)
        dataSourceConfig.sort = sortConfig;

    const listData = new DevExpress.data.DataSource(dataSourceConfig);

    let listConfig = {
        dataSource: listData, height: 600, grouped: hasGroup, collapsibleGroups: true, pageLoadMode: 'scrollBottom', group: 'Date',
        itemTemplate: e.itemTemplate,
        selectionMode: "none", // Disables selection and its highlight
        focusStateEnabled: false, // Optional: also removes the gray focus ring/background on click
        activeStateEnabled: false,
        hoverStateEnabled: false,
        allowItemDeleting: e.onItemDelete != undefined || deleteUrl.length > 0 ? true : false,
        itemDeleteMode: "slideButton", // Hoặc "slideButton" để hiện nút xác nhận trước khi xóa
        onItemRendered: function (e1) {
            // Replace with your condition (e.g., !e.itemData.canDelete)
            if (!(e1.itemData.AllowDelete ?? true)) {
                // console.log("onItemRendered not allow delete", e1);
                $(e1.itemElement).addClass("not-allow-delete");
            }
        },
        onItemDeleting: e.onItemDelete ?? function (e1) {
            const d = $.Deferred();
            e1.cancel = d.promise();
            var data = e1.itemData;
            console.log("deleteListItem", data);
            const actionName = e.deleteActionName ?? "xóa dữ liệu";

            DevExpress.ui.dialog.confirm(`<i>Bạn có chắc chắn muốn ${e.deleteActionName ?? actionName}?</i>`, "Xác nhận").then(function (dialogResult) {
                if (dialogResult) {
                    $.ajax({
                        url: deleteUrl,
                        method: "POST",
                        "data": data,
                        success: function (result) {
                            DevExpress.ui.dialog.alert(`Đã ${actionName}.`, "Thông báo").then(function(dialogResult) {
                                reloadList();
                            });
                        },
                        error: handleAjaxError
                    });
                } else {
                    d.resolve(true);
                }
            });
        }
    };

    if (hasGroup) {
        listConfig.groupTemplate = e.groupTemplate ?? function (data) {
            // console.log("groupTemplate", data);
            return $(`<div class='list-group'>${ddMMyyyyFrom(data.key)}</div>`);
        };
    }

    mainList = $('#main-list').dxList(listConfig).dxList("instance");

    const $notAllowDeleteContents = $('.dx-list-item .dx-list-item-content .not-allow-delete');
    console.log("$notAllowDeleteContents", $notAllowDeleteContents);
    $notAllowDeleteContents.parent().parent().addClass("not-allow-delete");

    console.log("e.listMarginTop", e.listMarginTop);
    if (e.listMarginTop != undefined)
        $('#main-list').css("margin-top", e.listMarginTop);
}

function reloadList() {
    onListLoad();
    reloadListKeepScroll(mainList);
}

function updateTotal(items) {
    let summaryItemValueDivs = $(".summary-item-value");
    for (var i = 0; i < summaryItems.length; i++) {
        let summaryItem = summaryItems[i];
        let total = getDataSum(items, summaryItem.field);
        $(summaryItemValueDivs[i]).text(`${numberFormatter.format(total)} ${summaryItem.unit}`);
    }
}

function setSummaryTitle(title, index) {
    $($(".summary-item-title")[index]).text(title);
}

function getSummaryValue(index) {
    return $($(".summary-item-value")[index]).text();
}

function editListItemDateTime(id, targetIdField) {
    var data = getListItemData(mainList, id);
    console.log("editListItemDateTime", data);
    const targetId = (targetIdField != undefined ? data[targetIdField] : id);

    showInputDateTimePopup({ dataId: targetId, date: new Date(data.Date), time: data.Time });
}

function deleteListItem(id, confirmMessage) {
    var data = getListItemData(mainList, id);
    console.log("deleteListItem", data);
    const name = data.Name ?? "dữ liệu";

    DevExpress.ui.dialog.confirm(confirmMessage ?? `<i>Bạn có chắc chắn muốn xóa ${name}?</i>`, "Xác nhận").then(function (dialogResult) {
        if (dialogResult) {
            $.ajax({
                url: deleteUrl,
                method: "POST",
                "data": data,
                success: function (result) {
                    reloadData();
                },
                error: handleAjaxError
            });
            return true;
        } else {
            return false;
        }
    });
}

function showDetailScreen() {
    console.log("showDetailScreen");
    isShowingDetail = true;

    $("#top-bar").remove();

    let pageHeader = $("#page-header");
    pageHeader.css({ "top": 0 });
    pageHeader.css({ "padding-top": 0 });

    let pageTitleContainer = $("#page-title-container");
    if (isLightPageHeader) {
        pageHeader.css({ "background-color": "transparent" });
        pageTitleContainer.css({ "background-color": "white", "padding": "8px 16px", "border-bottom": "solid 1px #ddd" });
    } else {
        pageTitleContainer.css({ "background-color": "var(--common-color-main)", "color": "white", "padding": "4px 16px" });
    }

    let pageTitle = $("#page-title");
    pageTitle.css({ "font-size": "1.4rem", "font-weight": "600", "margin-left": "8px" });

    $("#main-content").css({ "top": "50px", "bottom": "0" });
    if (isLightPageHeader) {
        $("#main-content").css({ "background-color": "#f6f7fa" });
    }

    $("#footer-menu").remove();
}

$.fn.createTextButton = function (e) {
    e.stylingMode = 'text';
    e.type = 'default';
    e.width = 'auto';
    if (e.elementAttr == undefined) {
        e.elementAttr = {};
    }
    if (e.elementAttr.class == undefined) {
        e.elementAttr.class = "";
    }
    e.elementAttr.class += " text-button";
    const $button = this.dxButton(e).dxButton("instance");
    adjustButtonIconIfNeeded(e, this);
    return $button;
};


$.fn.dateTimeLabelButton = function (e) {
    const $div = this;
    $div.data('date', e.date);
    $div.data('time', e.time);

    const button = $div.createTextButton({
        container: this, text: [e.date.ddMMyyyy(), e.time].join(" • "),
        onClick: function () {
            showInputDateTimePopup({
                title: "Chọn ngày giờ", date: $div.data('date'), time: $div.data('date').setHHmm($div.data('time')),
                updateInputDateTime: function () {
                    const date = $("#input-date-time-popup-date-box").dxDateBox("instance").option("value");
                    const time = $("#input-date-time-popup-time-box").dxDateBox("instance").option("text");

                    $div.data('date', date);
                    $div.data('time', time);

                    button.option("text", [date.ddMMyyyy(), time].join(" • "));

                    if (e.onDateChanged != undefined)
                        e.onDateChanged({ date: date, time: time });

                    $("#input-date-time-popup").remove();
                }
            });
        }
    });
    return button;
};