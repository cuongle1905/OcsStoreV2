using Google.Protobuf;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using OcsStore.Controllers;
using OcsStore.Models;
using System.Globalization;

namespace OcsStore.Pages
{
    public class BillingDetailModel : PageModel
    {
        private DataController _dataController;
        [FromQuery(Name = "customer")]
        public int CustomerId { get; set; }
        public Customer Customer;

        public BillingDetailModel(DataController dataController)
        {
            _dataController = dataController;
        }

        public void OnGet()
        {
            Customer = _dataController.GetCustomer(CustomerId);
        }
    }
}
