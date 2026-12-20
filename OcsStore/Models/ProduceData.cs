namespace OcsStore.Models
{
    public class ProduceData
    {
        public int ItemId { get; set; }
        public string ItemName { get; set; }
        public decimal Quantity { get; set; }
        public DateTime Date { get; set; }
        public string Time { get; set; }
        public ProduceMaterial[] Materials { get; set; }
    }
}
