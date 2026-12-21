using System;
using System.Collections.Generic;

namespace OcsStore.Models;

public partial class CustomerLastBillDetailView
{
    public short Customer { get; set; }

    public DateTime Date { get; set; }

    public string Time { get; set; }

    public int BillId { get; set; }

    public decimal VatPercent { get; set; }

    public decimal TotalValue { get; set; }

    public int BillDetailId { get; set; }

    public int Item { get; set; }

    public decimal Quantity { get; set; }

    public decimal Price { get; set; }
}
