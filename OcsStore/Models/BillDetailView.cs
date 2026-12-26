using System;
using System.Collections.Generic;

namespace OcsStore.Models;

public partial class BillDetailView
{
    public int Id { get; set; }

    public int Bill { get; set; }

    public short Store { get; set; }

    public DateTime Date { get; set; }

    public string Time { get; set; }

    public short User { get; set; }

    public short Customer { get; set; }

    public string CustomerName { get; set; }

    public decimal VatPercent { get; set; }

    public decimal? BillNet { get; set; }

    public decimal? BillVat { get; set; }

    public decimal BillGross { get; set; }

    public bool? Paid { get; set; }

    public int Item { get; set; }

    public short Unit { get; set; }

    public decimal Quantity { get; set; }

    public decimal Price { get; set; }

    public decimal Discount { get; set; }

    public decimal Value { get; set; }

    public string Note { get; set; }

    public int Ordinal { get; set; }

    public string ItemName { get; set; }

    public decimal? Soh { get; set; }

    public decimal? Ave { get; set; }
}
