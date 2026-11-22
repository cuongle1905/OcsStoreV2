using System;
using System.Collections.Generic;

namespace OcsStore.Models;

public partial class PaymentView
{
    public int Id { get; set; }

    public DateOnly Date { get; set; }

    public string Time { get; set; }

    public short Customer { get; set; }

    public decimal Amount { get; set; }

    public string CustomerName { get; set; }
}
