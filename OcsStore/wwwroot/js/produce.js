/** @type { any } */
var produceData = {};
var produceDataUI = {};
var getMaterialUrl = "";
var produceItemUrl = "";

function showProducePanel(produceInfo) {
    produceData = produceInfo;
    if (produceData.date == undefined) {
        [produceData.date, produceData.time] = getCurrentDateTime();
    }
    const panelConfig = {
        id: "produce-panel",
        title: produceData.title ?? "Tạo mẻ trộn",
        leftButtonText: "Hủy",
        rightButtonText: "Lưu mẻ trộn",
        onRightButtonClick: applyProduce
    }

    const panel = showPanel(panelConfig);
    produceDataUI.rightButton = panel.data('right-button');

    const $panelBody = $(panel.find(".panel-body")[0]);

    const $productInfo = $(`<div class='round-section bg-section-gray'>`).appendTo($panelBody);

    produceDataUI.itemSelectBox = appendSelectField({
        container: $productInfo, title: "Thành phẩm", elementAttr: { class: "no-border-box" },
        dataSource: produceData.items,
        onValueChanged: function (ee) {
            const selectedItem = ee.component.option("selectedItem");
            produceData.itemId = selectedItem.Id;
            produceData.itemName = selectedItem.Name;

            $.ajax({
                url: getMaterialUrl,
                method: "POST",
                data: { itemId: produceData.itemId },
                success: function (result) {
                    produceData.materials = result.map(m => ({ Id: m.Material, Name: m.Name, BaseQuantity: m.Quantity, EstimateQuantity: m.Quantity * (produceData.quantity ?? 0), Quantity: m.Quantity * (produceData.quantity ?? 0), Soh: m.Soh }));
                    console.log("GetMaterials", result, produceData.materials);
                    produceDataUI.materialList.getDataSource().store()._array = produceData.materials;
                    produceDataUI.materialList.reload();
                    refreshProduceDataPanelButton();
                },
                error: handleAjaxError
            });
        }
    });

    const $produceDateTime = $(`<div class='label-color'>`).appendTo($productInfo);
    $produceDateTime.dateTimeLabelButton({
        date: produceData.date, time: produceData.time, elementAttr: { class: "label-color" },
        onDateChanged: function (e) {
            produceData.date = e.date;
            produceData.time = e.time;
        }
    });

    $(`<div class='fw-600 mt-3 mb-2'>Kg thành phẩm cần trộn</div>`).appendTo($panelBody);
    produceDataUI.quantityBox = appendNumberBox({
        id: "produce-quantity", container: $panelBody, height: "30px", format: "#,##0.#", min: produceData.quantity, max: 9999,
        onFocusIn: onNumberBoxFocusIn,
        onValueChanged: function (e) {
            console.log("produce-quantity onValueChanged", e);
            produceData.quantity = e.value;
            if (produceData.materials != undefined) {
                for (var material of produceData.materials) {
                    material.EstimateQuantity = e.value * material.BaseQuantity;
                    material.Quantity = material.EstimateQuantity;
                }
                produceDataUI.materialList.reload();
                refreshProduceDataPanelButton();
            }
        }
    });

    if (produceData.quantity != undefined) {
        $(`<div class='label-color mt-2 fs-09'>Không nhỏ hơn ${numberFormatter1.format(produceData.quantity)} kg đang thiếu. Được tăng để trộn dư.</div>`).appendTo($panelBody);
    }

    $(`<div class='fw-600 mt-3 mb-2'>Hạt rang theo công thức</div>`).appendTo($panelBody);

    const $listHeader = $(`<div class='round-list-header'>`).appendTo($panelBody);
    $(`<div class='flex-fill'>Mã hạt</div>`).appendTo($listHeader);
    $(`<div class='text-end' style='width: 100px'>Dự kiến</div>`).appendTo($listHeader);
    $(`<div class='text-end' style='width: 100px'>Thực dùng</div>`).appendTo($listHeader);

    const $materialList = $(`<div id="produce-material-list" class='round-list'>`).appendTo($panelBody);
    let listConfigs = {
        dataSource: new DevExpress.data.DataSource({
            store: new DevExpress.data.ArrayStore({
                key: 'Id',
                data: produceData.materials,
            })
        }),
        hoverStateEnabled: false,
        itemTemplate: function (data) {
            console.log("Materials itemTemplate", data);
            const $listItem = $(`<div class='d-flex align-items-center' style=''>`);

            $(`<div class='flex-fill fw-600 fs-11'>${data.Name}<div class='label-color fs-09'>Tồn ${numberFormatter1.format(data.Soh)} kg</div></div>`).appendTo($listItem);

            $(`<div id='produce-list-item-estimate-${data.Id}' class='text-end label-color' style='width: 100px'>${numberFormatter1.format(data.EstimateQuantity)} kg</div>`).appendTo($listItem);

            const $listQuantity = $(`<div class='d-flex align-items-center justify-content-end label-color' style='width: 100px'>`).appendTo($listItem);
            const $quantityNumberBox = $(`<div>`).appendTo($listQuantity);
            appendNumberBox({
                id: `produce-quantity-box-${data.Id}`, container: $quantityNumberBox, width: "60px", height: "30px",
                format: "#,##0.#", min: 0, max: 9999, value: data.Quantity,
                onFocusIn: onNumberBoxFocusIn,
                onValueChanged: function (e) {
                    data.Quantity = e.value;
                    console.log("produce-quantity-box onValueChanged", data);
                }
            });

            $(`<div class='label-color ms-2'>kg</div>`).appendTo($listQuantity);

            return $listItem;
        }
    }
    produceDataUI.materialList = $materialList.dxList(listConfigs).dxList('instance');

    if (produceData.itemId != undefined)
        produceDataUI.itemSelectBox.option("value", produceData.itemId);

    if (produceData.quantity != undefined)
        produceDataUI.quantityBox.option("value", produceData.quantity);

    refreshProduceDataPanelButton();

    return panel;
}

function refreshProduceDataPanelButton() {
    produceDataUI.rightButton.option("disabled", produceData.itemId == undefined || produceData.quantity == undefined || produceData.quantity <= 0);
}

function applyProduce() {
    console.log("applyProduce", produceData);
    for (const material of produceData.materials) {
        if (material.Quantity > material.Soh) {
            DevExpress.ui.dialog.alert(`Không đủ số lượng ${material.Name}`, "Cảnh báo");
            return;
        }
    }

    DevExpress.ui.dialog.confirm(`<i>Bạn có chắc chắn muốn lưu mẻ trộn?</i>`, "Xác nhận").then(function (dialogResult) {
        if (dialogResult) {
            produceData.backupDate = produceData.date;
            produceData.date = produceData.date.toISOString();
            $.ajax({
                url: produceItemUrl,
                method: "POST",
                contentType: 'application/json; charset=utf-8', // Bắt buộc phải có dòng này
                data: JSON.stringify(produceData),              // Bắt buộc chuyển object thành chuỗi JSON
                success: function (result) {
                    closePanel();

                    if (produceData.onDataChanged != undefined) {
                        produceData.onDataChanged(produceData);
                    }
                },
                error: function (xhr, status, error) {
                    produceData.date = produceData.backupDate;
                    handleAjaxError(xhr, status, error);
                }
            });
        }
    });
}
