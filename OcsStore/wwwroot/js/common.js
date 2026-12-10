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
        container.html(`<a href="#" class="icon-link" onclick="deleteRowData(${options.rowIndex});"><i class="bi bi-trash"></i></a>`)
}

function editTimeCellTemplate(container, options) {
    container.html(`<a href="#" class="text-link" onClick="editRowDateTime(${options.rowIndex});">${options.text}</a>`);
}

function editTimeCellTemplateForContent(container, options, htmlContent) {
    container.html(`<a href="#" class="text-link" onClick="editRowDateTime(${options.rowIndex});">${htmlContent}</a>`);
}

function linkCellTemplate(container, options) {
    container.html(`<a href="#" class="text-link" onClick="cellLinkClicked(${options.rowIndex});">${options.text}</a>`);
}

var cellLinkUrl = '';

function cellLinkClicked(rowIndex) {
    let grid = $("#main-grid").dxDataGrid("instance");
    const visibleRows = grid.getVisibleRows();
    const rowData = visibleRows[rowIndex].data;
    location.href = cellLinkUrl + (cellLinkUrl.includes("?") ? "&" : "?" ) + `id=${rowData.Id}`;
}

String.prototype.lowercaseFirstLetter = function () {
    return this.charAt(0).toLowerCase() + this.slice(1);
};

var deleteUrl = '@Url.Action("Delete", "Item")';
var deleteRowKeyFields = [];

function deleteRowData(rowIndex) {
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

function editRowDateTime(rowIndex) {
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
                        updateInputDateTime();
                }
            }
        }]
    }).dxPopup("instance");

    inputDateTimePopup.show();
}

function updateInputDateTime() {
    inputDateTimeValues.date = $("#input-date-time-popup-date-box").dxDateBox("instance").option("value").toISOString();
    inputDateTimeValues.time = $("#input-date-time-popup-time-box").dxDateBox("instance").option("text");
    console.log("updateInputDateTime", inputDateTimeValues);
    $.ajax({
        url: editDateTimeUrl, method: "POST", "data": inputDateTimeValues,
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
    const div = appendControlDiv(e);
    div.dxButton({
        text: e.text,
        width: e.width,
        type: e.type,
        stylingMode: e.style,
        icon: e.icon,
        onClick: e.onClick
    });
    return div.dxButton("instance");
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

var goBackAfterSaving = false;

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


Date.prototype.addDays = function (days) {
    var date = new Date(this.valueOf());
    date.setDate(date.getDate() + days);
    return date;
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
        displayExpr: e.nameField,
        valueExpr: e.idField,
        value: e.value,
        acceptCustomValue: e.acceptCustomValue,
        onFocusIn: e.onFocusIn,
        onValueChanged: (e.acceptCustomValue ? function (ee) { selectControlInputText(ee.element); if (typeof e.onValueChanged === "function") e.onValueChanged(ee); } : e.onValueChanged),
        placeholder: "Chọn...",
        dropDownOptions: {
            width: "200px",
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
        tabLink.on("click", function () {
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
