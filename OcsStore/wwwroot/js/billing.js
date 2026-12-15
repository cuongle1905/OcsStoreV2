var cancelBillPaymentUrl = "";
var cancelPaymentUrl = "";

function updateBillPayment(billId, paid, desc) {
    if (paid)
        payBill(billId, desc);
    else
        cancelBillPayment(billId, desc);
}

function payBill(billId, desc) {
    desc = (desc == undefined ? "" : " " + desc);
    showInputDateTimePopup({ dataId: billId, title: `Thanh toán đơn #${billId}${desc}`, target: 'BillPayment' });
}

function cancelBillPayment(billId, desc) {
    desc = (desc == undefined ? "" : " " + desc);

    DevExpress.ui.dialog.confirm(`<i>Bạn có chắc chắn hủy thanh toán đơn #${billId}${desc}?</i>`, "Xác nhận").then(function(dialogResult) {
        if (dialogResult) {
            $.ajax({
                url: cancelBillPaymentUrl,
                method: "POST",
                data: { Id: billId },
                success: function (result) {
                    reloadList();
                },
                error: function (xhr, status, error) {
                    console.log("xhr", xhr, "status", status, "error", error);
                    DevExpress.ui.dialog.alert("Có lỗi xảy ra. Vui lòng thử lại sau.", "Cảnh báo");
                }
            });
        }
    });
}

function cancelPayment(paymentId, desc) {
    desc = (desc == undefined ? "" : " " + desc);

    DevExpress.ui.dialog.confirm(`<i>Bạn có chắc chắn hủy thanh toán ${desc}?</i>`, "Xác nhận").then(function (dialogResult) {
        if (dialogResult) {
            $.ajax({
                url: cancelPaymentUrl,
                method: "POST",
                data: { Id: paymentId },
                success: function (result) {
                    reloadList();
                },
                error: function (xhr, status, error) {
                    console.log("xhr", xhr, "status", status, "error", error);
                    DevExpress.ui.dialog.alert("Có lỗi xảy ra. Vui lòng thử lại sau.", "Cảnh báo");
                }
            });
        }
    });
}               