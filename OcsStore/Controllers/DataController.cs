using DevExtreme.AspNet.Data;
using DevExtreme.AspNet.Mvc;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using OcsStore.Models;
using Org.BouncyCastle.Asn1.Cms;
using System.Net;
using System.Net.Http;
using System.Net.Mail;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace OcsStore.Controllers
{
    [Route("api/[controller]/[action]")]
    public class DataController : Controller
    {
        private MyDbContext _context;

        public DataController(MyDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        public IActionResult GetUserManagementViews(DataSourceLoadOptions loadOptions)
        {
            var result = DataSourceLoader.Load(_context.UserManagementViews, loadOptions);
            return Ok(result);
        }

        private void SaveUser(User user)
        {
            if (user.Id == 0)
            {
                try
                {
                    user.Id = (short)(_context.Users.Max(i => i.Id) + 1);
                }
                catch
                {
                    user.Id = 1;
                }

                _context.Users.Add(user);
            }
            else
            {
                _context.Users.Update(user);
            }
            _context.SaveChanges();
        }

        [HttpPost]
        public IActionResult SaveUsers(User[] data)
        {
            foreach (User user in data)
            {
                SaveUser(user);
            }
            return Ok();
        }

        [HttpPost]
        public IActionResult GetExpenseTypes(DataSourceLoadOptions loadOptions)
        {
            var result = DataSourceLoader.Load(_context.ExpenseTypes.OrderBy(i => i.Ordinal), loadOptions);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult GetExpenses(DateTime fromDate, DateTime toDate, DataSourceLoadOptions loadOptions)
        {
            var result = DataSourceLoader.Load(_context.Expenses.Where(i => i.Date >= fromDate && i.Date <= toDate).OrderByDescending(i => i.Id).OrderByDescending(i => i.Date), loadOptions);
            return Ok(result);
        }

        private void SaveExpense(Expense expense)
        {
            expense.Date = Common.GetLocalDateWithoutTime(expense.Date); // Remove hour, minute...
            if (expense.Id == 0)
            {
                try
                {
                    expense.Id = (short)(_context.Expenses.Max(i => i.Id) + 1);
                }
                catch
                {
                    expense.Id = 1;
                }

                _context.Expenses.Add(expense);
            }
            else
            {
                _context.Expenses.Update(expense);
            }
            _context.SaveChanges();
        }

        [HttpPost]
        public IActionResult SaveExpenses(Expense[] data)
        {
            foreach (Expense expense in data)
            {
                SaveExpense(expense);
            }
            return Ok();
        }

        [HttpPost]
        public IActionResult DeleteExpense(int id)
        {
            var expense = _context.Expenses.FirstOrDefault(i => i.Id == id);
            if (expense != null)
            {
                _context.Expenses.Remove(expense);
                _context.SaveChanges();
            }
            return Ok();
        }

        public Customer GetCustomer(int id)
        {
            return _context.Customers.FirstOrDefault(i => i.Id == id);
        }

        [HttpPost]
        public IActionResult UpdateDateTime(int id, DateTime date, string time, string target)
        {
            date = TimeZoneInfo.ConvertTimeFromUtc(date, TimeZoneInfo.Local);
            date = new DateTime(date.Year, date.Month, date.Day);

            if (target == "BillPayment")
                return SaveBillPayment(id, date, time);
            if (target == "CustomerPayment")
                return SaveCustomerPayment(id, date, time);

            return Ok();
        }

        public IActionResult SaveCustomerPayment(int id, DateTime date, string time)
        {
            var bills = _context.Bills.Where(i => !i.Deleted && !(i.Paid ?? false) && i.Customer == id).ToArray();
            var userId = Session.UserId(Request);
            foreach (Bill bill in bills)
            {
                DBBilling.CreatePayment(_context, bill, userId, date, time);
            }
            return Ok();
        }

        public IActionResult SaveBillPayment(int id, DateTime date, string time)
        {
            var bill = _context.Bills.Where(i => !i.Deleted && !(i.Paid ?? false) && i.Id == id).FirstOrDefault();
            var userId = Session.UserId(Request);
            if (bill != null)
            {
                DBBilling.CreatePayment(_context, bill, userId, date, time);
            }
            return Ok();
        }


        [HttpPost]
        public IActionResult GetSaleItemView(int itemId)
        {
            var item = _context.SaleItemViews.FirstOrDefault(i => i.Item == itemId);
            return Ok(item);
        }

        [HttpPost]
        public IActionResult GetMaterials(int itemId)
        {
            var data = _context.ItemMaterialViews.AsNoTracking().Where(i => i.Item == itemId);
            return Ok(data);
        }

        [HttpPost]
        public IActionResult ProduceItem([FromBody]ProduceData produceData)
        {
            _context.Database.BeginTransaction();

            Processing processing = new Processing
            {
                Id = DB.GetNewId(_context, "processing"),
                Item = produceData.ItemId,
                Quantity = produceData.Quantity,
                Date = Common.GetLocalDateWithoutTime(produceData.Date), // Remove hour, minute...
                Time = produceData.Time,
                Store = 1,
                Unit = 1,
                User = Session.UserId(Request),
                DateCreated = DateTime.Today,
                TimeCreated = DateTime.Now.ToString("HH:mm")
            };
            _context.Processings.Add(processing);
            _context.SaveChanges();

            int inputId = DB.GetNewId(_context, "processing_input");
            var tranId = DB.GetNewId(_context, "store_transaction");

            ProcessingInput processingInput = new ProcessingInput();
            try
            {
                foreach (var material in produceData.Materials)
                {
                    ++inputId;
                    processingInput = new ProcessingInput { Id = inputId, Processing = processing.Id, Item = material.Id, Unit = 1, Quantity = material.Quantity };
                    _context.ProcessingInputs.Add(processingInput);

                    _context.SaveChanges();
                    DBProcessing.UpdateStoreTransactionForProcessingInput(_context, tranId++, processing, processingInput);
                }

                DBProcessing.UpdateStoreTransactionForProcessingOutput(_context, tranId, processing); // Call at the end to calculate correct price
            }
            catch (Exception ex)
            {
                _context.Database.RollbackTransaction();
                return BadRequest(ex.Message);
            }

            _context.Database.CommitTransaction();
            return Ok(processing.Id);
        }

        [HttpPost]
        public IActionResult GetDataView([FromBody]DataViewPayload payload)
        {
            var data = _context.BillViews;
            var result = DataSourceLoader.Load(data, payload.LoadOptions);
            if (payload.Config.Name == "Bills")
                return GetBills(payload);
            if (payload.Config.Name == "ProductProcessings")
                return GetProcessingViews(payload, 3);
            if (payload.Config.Name == "Receivings")
                return GetReceivings(payload);
            if (payload.Config.Name == "CustomerBilling")
                return GetCustomerBilling(payload);
            if (payload.Config.Name == "CustomerBillingDetail")
                return GetCustomerBillingDetail(payload);

            return Ok();
        }

        private IActionResult GetBills(DataViewPayload payload)
        {
            var fromDate = Common.GetLocalDateWithoutTime(payload.Config.FromDate); // Remove hour, minute...
            var toDate = Common.GetLocalDateWithoutTime(payload.Config.ToDate); // Remove hour, minute...

            var customerIdNumbers = payload.Config.Filters[0].SelectedValues;
            var paymentStatusNumbers = payload.Config.Filters[1].SelectedValues;
            bool getAllPaymentStatuses = paymentStatusNumbers.Length != 1;
            bool isPaid = false;
            if (!getAllPaymentStatuses)
                isPaid = paymentStatusNumbers[0] == 1;

            var billDetailViews = _context.BillDetailViews.Where(i => i.Date >= fromDate && i.Date <= toDate && (customerIdNumbers.Length == 0 || customerIdNumbers.Contains(i.Customer)) && (getAllPaymentStatuses || i.Paid == isPaid)).ToArray();

            var isAdmin = Session.IsAdmin(Request);
            var userId = Session.UserId(Request);
            List<DetailedBill> detailedBills = new List<DetailedBill>();
            DetailedBill detailedBill = new DetailedBill { Id = 0 };
            foreach (var d in billDetailViews)
            {
                if (d.Bill != detailedBill.Id)
                {
                    if (detailedBill.Id > 0)
                    {
                        detailedBill.TotalQuantity = detailedBill.Details.Sum(i => i.Quantity);
                    }

                    detailedBill = new DetailedBill
                    {
                        Id = d.Bill,
                        Customer = d.Customer,
                        CustomerName = d.CustomerName,
                        Date = d.Date,
                        Time = d.Time,
                        VatPercent = d.VatPercent,
                        Net = d.BillNet ?? 0,
                        Vat = d.BillVat ?? 0,
                        Gross = d.BillGross,
                        Paid = d.Paid ?? false,
                        AllowDelete = isAdmin || (d.User == userId && d.Date == DateTime.Today),
                        Details = new List<BillDetailView>()
                    };

                    detailedBills.Add(detailedBill);
                }
                detailedBill.Details.Add(d);
            }
            if (detailedBill.Id > 0)
            {
                detailedBill.TotalQuantity = detailedBill.Details.Sum(i => i.Quantity);
            }

            var result = DataSourceLoader.Load(detailedBills, payload.LoadOptions);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult GetProcessingViews(DataViewPayload payload, sbyte itemGroup)
        {
            var fromDate = Common.GetLocalDateWithoutTime(payload.Config.FromDate); // Remove hour, minute...
            var toDate = Common.GetLocalDateWithoutTime(payload.Config.ToDate); // Remove hour, minute...
            var itemIds = payload.Config.Filters[0].SelectedValues;

            var data = _context.ProcessingViews.Where(i => i.ItemGroup == itemGroup && (itemIds.Length == 0 || itemIds.Contains(i.Item)) && i.Date >= fromDate && i.Date <= toDate).ToArray();
            var isAdmin = Session.IsAdmin(Request);
            var userId = Session.UserId(Request);
            foreach (var record in data)
            {
                record.AllowDelete = isAdmin || (record.User == userId && record.DateCreated == DateTime.Today);
            }
            var result = DataSourceLoader.Load(data, payload.LoadOptions);
            return Ok(result);
        }

        public IActionResult GetReceivings(DataViewPayload payload)
        {
            var fromDate = Common.GetLocalDateWithoutTime(payload.Config.FromDate); // Remove hour, minute...
            var toDate = Common.GetLocalDateWithoutTime(payload.Config.ToDate); // Remove hour, minute...
            var itemIds = payload.Config.Filters[0].SelectedValues;

            var data = _context.ReceivingDetailViews.Where(i => (itemIds.Length == 0 || itemIds.Contains(i.Item)) && i.Date >= fromDate && i.Date <= toDate).ToArray();
            var isAdmin = Session.IsAdmin(Request);
            var userId = Session.UserId(Request);
            foreach (var record in data)
            {
                record.AllowDelete = isAdmin || (record.User == userId && record.DateCreated == DateTime.Today);
            }
            var result = DataSourceLoader.Load(data, payload.LoadOptions);
            return Ok(result);
        }

        public IActionResult GetCustomerBilling(DataViewPayload payload)
        {
            var statusIds = payload.Config.Filters[0].SelectedValues;
            var isDebtOnly = statusIds.Length > 0 && statusIds[0] == 0;
            var data = _context.CustomerBillingViews.Where(i => !isDebtOnly || i.Debt > 0).OrderByDescending(i => i.Debt).ToArray();

            foreach (var header in payload.Config.Headers)
            {
                if (header.Sortable && header.IsSelected && !header.SortDesc)
                {
                    data = data.OrderBy(i => i.Debt).ToArray();
                }
            }

            var result = DataSourceLoader.Load(data, payload.LoadOptions);
            return Ok(result);
        }

        public IActionResult GetCustomerBillingDetail(DataViewPayload payload)
        {
            var statusIds = payload.Config.Filters[0].SelectedValues;
            var transactionType = statusIds.Length > 0 ? statusIds[0] : 1;

            int customerId = 0;
            if (payload.Config.ExtraParams["CustomerId"] is JsonElement element)
            {
                customerId = element.GetInt32();
            }

            var data = _context.CustomerTransactionViews.Where(i => i.Customer == customerId && i.Type == transactionType && (transactionType == 2 || i.BillPaid == false)).OrderByDescending(i => i.Ordinal);

            var result = DataSourceLoader.Load(data, payload.LoadOptions);
            return Ok(result);
        }
    }
}
