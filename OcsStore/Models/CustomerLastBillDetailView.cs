using System;
using System.Collections.Generic;

namespace OcsStore.Models;

public partial class CustomerLastBillDetailView
{
    public short Customer { get; set; }

    public int Item { get; set; }

    public int? BillDetailId { get; set; }

    public decimal Quantity { get; set; }

    public decimal Price { get; set; }

    public int Bill { get; set; }

    public decimal VatPercent { get; set; }
}
