using Org.BouncyCastle.Asn1.Crmf;

namespace OcsStore.Models
{
    public class DetailedBill
    {
        public int Id { get; set; }

        public short Store { get; set; }

        public DateTime Date { get; set; }

        public string Time { get; set; }

        public short Customer { get; set; }

        public string CustomerName { get; set; }

        public decimal VatPercent { get; set; }

        public decimal Net { get; set; }

        public decimal Vat { get; set; }

        public decimal Gross { get; set; }

        public bool Paid { get; set; }

        public decimal TotalQuantity { get; set; }

        public bool AllowDelete { get; set; }

        public List<BillDetailView> Details { get; set; }
    }
}
