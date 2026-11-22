using System;
using System.Collections.Generic;

namespace OcsStore.Models;

public partial class CashInventory
{
    public int Id { get; set; }

    public DateTime Date { get; set; }

    public decimal Balance { get; set; }

    public short? UserCreated { get; set; }

    public DateTime? DateCreated { get; set; }
}
