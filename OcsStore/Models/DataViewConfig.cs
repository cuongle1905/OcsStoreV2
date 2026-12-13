using DevExtreme.AspNet.Mvc;

namespace OcsStore.Models
{
    public class DataViewPayload
    {
        public DataViewConfig Config { get; set; }
        public DataSourceLoadOptions LoadOptions { get; set; }
    }

    public class DataViewConfig
    {
        public string Name { get; set; }
        public DateTime FromDate { get; set; }
        public DateTime ToDate { get; set; }
        public DataFilter[] Filters { get; set; }
        public DataHeader[] Headers { get; set; }
        public Dictionary<string, object> ExtraParams { get; set; }
    }

    public class  DataFilter
    {
        public string Name { get; set; }
        public string Title { get; set; }
        public IdName[] Values { get; set; }
        public bool SearchEnabled { get; set; }
        public int[] SelectedValues { get; set; }
    }

    public class DataHeader
    {
        public string Name { get; set; }
        public string Title { get; set; }
        public bool Sortable { get; set; }
        public bool IsSelected { get; set; }
        public bool SortDesc { get; set; }
    }
}
