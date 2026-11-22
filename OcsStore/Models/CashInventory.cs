using System;
using System.Collections.Generic;

namespace OcsStore.Models;

public partial class CashInventory
{
    public DateOnly Date { get; set; }

    public decimal Balance { get; set; }
}
