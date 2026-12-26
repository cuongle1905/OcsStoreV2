using System;
using System.Collections.Generic;

namespace OcsStore.Models;

public partial class LastProcessingItemView
{
    public int Item { get; set; }

    public long? TransactionOrdinal { get; set; }

    public int Processing { get; set; }
}
