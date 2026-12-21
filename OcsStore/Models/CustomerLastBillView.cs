using System;
using System.Collections.Generic;

namespace OcsStore.Models;

public partial class CustomerLastBillView
{
    public short Customer { get; set; }

    public DateTime Date { get; set; }

    public string Time { get; set; }

    public int BillId { get; set; }

    public decimal VatPercent { get; set; }

    public decimal TotalValue { get; set; }
}
