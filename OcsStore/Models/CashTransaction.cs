namespace OcsStore.Models
{
    public class CashTransaction
    {
        public int Id { get; set; }
        public DateOnly Date { get; set; }
        public string Time { get; set; }
        public sbyte Type { get; set; }
        public int MainId { get; set; }
        public string Desc { get; set; }
        public decimal Amount { get; set; }
        public decimal Balance { get; set; }
    }
}
