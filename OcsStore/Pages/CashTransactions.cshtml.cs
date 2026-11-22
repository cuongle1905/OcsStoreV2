using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using OcsStore.Controllers;
using OcsStore.Models;

namespace OcsStore.Pages
{
    public class CashTransactionsModel : PageModel
    {
        public List<IdName> ReportMonths = new List<IdName>();
        private readonly SalesController _salesController;

        public CashTransactionsModel(SalesController salesController)
        {
            _salesController = salesController;
        }

        public void OnGet()
        {
            ReportMonths = _salesController.GetReportMonths();
        }
    }
}
