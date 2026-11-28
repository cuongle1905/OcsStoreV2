using DevExtreme.AspNet.Data;
using DevExtreme.AspNet.Mvc;
using Google.Protobuf.WellKnownTypes;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using OcsStore.Models;
using System.Collections;
using System.Net;
using System.Net.Http;
using System.Net.Mail;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using ZstdSharp.Unsafe;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace OcsStore.Controllers
{
    [Route("api/[controller]/[action]")]
    public class BillingController: Controller
    {
        private MyDbContext _context;

        public BillingController(MyDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        public IActionResult GetCustomerBillings(DataSourceLoadOptions loadOptions)
        {
            var data = _context.CustomerBillingViews.ToArray();
            var result = DataSourceLoader.Load(data, loadOptions);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult GetCustomer(int id)
        {
            var data = _context.Customers.FirstOrDefault(i => i.Id == id);
            return Ok(data);
        }

        public List<Customer> GetCustomers()
        {
            var data = _context.Customers.ToList();
            return data;
        }

        [HttpPost]
        public IActionResult GetCustomerTransactionViews(short customerId, DataSourceLoadOptions loadOptions)
        {
            var data = _context.CustomerTransactionViews.Where(i => i.Customer == customerId).OrderByDescending(i => i.Ordinal);
            var result = DataSourceLoader.Load(data, loadOptions);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult EditPaymentTransactionDateTime(int id, DateTime date, string time)
        {
            date = TimeZoneInfo.ConvertTimeFromUtc(date, TimeZoneInfo.Local);
            date = new DateTime(date.Year, date.Month, date.Day);
            DateOnly dateOnly = new DateOnly(date.Year, date.Month, date.Day);

            var customerTran = _context.CustomerTransactions.FirstOrDefault(i => i.Type == CustomerTransactionType.Payment && i.Id == id);
            if (customerTran != null)
            {
                var paymentId = customerTran.MainId;
                var payment = _context.Payments.FirstOrDefault(i => i.Id == paymentId);
                if (payment != null)
                {
                    var paymentDetails = _context.PaymentDetails.Where(i => i.Payment == paymentId).ToArray();
                    foreach (PaymentDetail d in paymentDetails)
                    {
                        var bill = _context.Bills.FirstOrDefault(i => i.Id == d.Bill);
                        if (bill != null)
                        {
                            if (bill.Date > date)
                                return BadRequest("Payment date < Bill date");

                            if (bill.Date == date && bill.Time.CompareTo(time) > 0)
                                return BadRequest("Payment time < Bill time");
                        }
                    }

                    _context.Database.BeginTransaction();
                    customerTran.Date = dateOnly;
                    customerTran.Time = time;
                    customerTran.Ordinal = DB.GetNewTransactionOrdinal(_context, date, time, customerTran.Id);
                    _context.CustomerTransactions.Update(customerTran);
                    _context.SaveChanges();
                    DBBilling.UpdateCustomerTransactionDebt(_context, customerTran.Customer, 0);

                    payment.Date = dateOnly;
                    payment.Time = time;
                    _context.Payments.Update(payment);
                    _context.SaveChanges();
                    _context.Database.CommitTransaction();
                }
            }
            return Ok();
        }

        [HttpPost]
        public IActionResult SaveCustomerPayment(int customerId, DateTime date, string time)
        {
            date = TimeZoneInfo.ConvertTimeFromUtc(date, TimeZoneInfo.Local);
            date = new DateTime(date.Year, date.Month, date.Day);

            var bills = _context.Bills.Where(i => !i.Deleted && !(i.Paid ?? false) && i.Customer == customerId).ToArray();
            var userId = Session.UserId(Request);
            foreach (Bill bill in bills)
            {
                DBBilling.CreatePayment(_context, bill, userId, date, time);
            }
            return Ok();
        }

        [HttpPost]
        public IActionResult SaveBillPayment(int billId, DateTime date, string time)
        {
            date = TimeZoneInfo.ConvertTimeFromUtc(date, TimeZoneInfo.Local);
            date = new DateTime(date.Year, date.Month, date.Day);

            var bill = _context.Bills.FirstOrDefault(i => !i.Deleted && !(i.Paid ?? false) && i.Id == billId);
            if (bill != null)
            {
                var userId = Session.UserId(Request);
                DBBilling.CreatePayment(_context, bill, userId, date, time);
            }
            return Ok();
        }

        [HttpPost]
        public IActionResult GetCashTransactions(int month, int year, DataSourceLoadOptions loadOptions)
        {
            DateTime beginTime = new DateTime(year, month, 1);
            DateTime endTime = beginTime.AddMonths(1);

            var prevCashInventory = _context.CashInventories.Where(i => i.Date < beginTime).OrderByDescending(i => i.Date).FirstOrDefault();
            beginTime = (prevCashInventory != null ? prevCashInventory.Date : new DateTime(2000, 1, 1));

            List<CashTransaction> transactions = new List<CashTransaction>();
            if (prevCashInventory != null)
            {
                var transation = new CashTransaction() { Type = CashTransactionType.Inventory, Date = prevCashInventory.Date, Time = "23:59", Desc = "Kiểm quỹ", Balance = prevCashInventory.Balance  };
                transactions.Add(transation);
            }

            var inventories = _context.CashInventories.Where(i => i.Date > beginTime && i.Date < endTime).OrderBy(i => i.Date).ToArray();
            foreach (var inventory in inventories)
            {
                var transation = new CashTransaction() { Type = CashTransactionType.Inventory, Date = inventory.Date, Time = "23:59", Desc = "Kiểm quỹ", Balance = inventory.Balance };
                transactions.Add(transation);
            }

            var payments = _context.PaymentViews.Where(i => i.Date.ToDateTime(TimeOnly.MinValue) >= beginTime && i.Date.ToDateTime(TimeOnly.MinValue) < endTime).OrderBy(i => i.Time).OrderBy(i => i.Date).ToArray();

            foreach (var payment in payments)
            {
                var transation = new CashTransaction() { Type = CashTransactionType.Payment, Date = payment.Date.ToDateTime(TimeOnly.MinValue), Time = payment.Time, Desc = "Thanh toán (" + payment.CustomerName + ")", Amount = payment.Amount };
                transactions.Add(transation);
            }

            var receivings = _context.ReceivingDetailViews.Where(i => i.Date >= beginTime && i.Date < endTime).OrderBy(i => i.Time).OrderBy(i => i.Date).ToArray();
            foreach (var receiving in receivings)
            {
                var transation = new CashTransaction() { Type = CashTransactionType.Receiving, Date = receiving.Date, Time = receiving.Time, Desc = "Nhập hàng (" + receiving.ItemName + ")", Amount = -(decimal)receiving.Value * 1000 };
                transactions.Add(transation);
            }

            var expenses = _context.Expenses.Where(i => i.Date >= beginTime && i.Date < endTime).OrderBy(i => i.Date).ToArray();
            foreach (var expense in expenses)
            {
                var transation = new CashTransaction() { Type = CashTransactionType.Expense, Date = expense.Date, Time = expense.Date.ToString("HH:mm"), Desc = "Chi (" + expense.Content + ")", Amount = -(decimal)expense.Amount };
                transactions.Add(transation);
            }

            transactions = transactions.OrderBy(i => i.Time).OrderBy(i => i.Date).ToList();

            List<CashTransaction> monthTrans = new List<CashTransaction>();
            decimal balance = 0;
            int id = 1;
            foreach (var transaction in transactions)
            {
                bool isCorrectMonth = (transaction.Date.Month == month && transaction.Date.Year == year);
                if (isCorrectMonth)
                {
                    if (monthTrans.Count == 0)
                    {
                        var beginTransation = new CashTransaction() { Id = 1, Type = CashTransactionType.OpenClose, Date = new DateTime(year, month, 1), Time = "00:00", Desc = "Tồn đầu kỳ", Balance = balance };
                        monthTrans.Add(beginTransation);
                    }
                }

                if (transaction.Type == CashTransactionType.Inventory)
                    balance = transaction.Balance;
                else
                    balance += transaction.Amount;

                if (isCorrectMonth)
                {
                    transaction.Id = ++id;
                    transaction.Balance = balance;
                    monthTrans.Add(transaction);
                }
            }

            var endTransation = new CashTransaction() { Id = ++id, Type = CashTransactionType.OpenClose, Date = new DateTime(year, month, 1), Time = "23:59", Desc = "Tồn cuối kỳ", Balance = balance };
            monthTrans.Add(endTransation);

            monthTrans.Reverse();

            var result = DataSourceLoader.Load(monthTrans, loadOptions);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult SaveCashInventories(CashInventory[] details)
        {
            foreach (CashInventory detail in details)
            {
                SaveCashInventory(detail);
            }
            return Ok();
        }

        private void SaveCashInventory(CashInventory cashInventory)
        {
            CashInventory targetCashInventory;
            if (cashInventory.Id == 0)
            {
                cashInventory.Id = DB.GetNewId(_context, "cash_inventory");
                targetCashInventory = cashInventory;
                _context.CashInventories.Add(targetCashInventory);
            }
            else
            {
                targetCashInventory = _context.CashInventories.Where(i => i.Id == cashInventory.Id).FirstOrDefault();
                if (targetCashInventory == null)
                    return;
            }
            targetCashInventory.Date = cashInventory.Date;
            targetCashInventory.Balance = cashInventory.Balance;
            targetCashInventory.UserCreated = Session.UserId(Request);
            targetCashInventory.DateCreated = DateTime.Now;
            _context.SaveChanges();
        }

        [HttpPost]
        public IActionResult GetCashInventories(DataSourceLoadOptions loadOptions)
        {
            var data = _context.CashInventories.OrderByDescending(i => i.Date).ToArray();
            var result = DataSourceLoader.Load(data, loadOptions);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult DeleteCashInventory(int id)
        {
            var cashInventory = _context.CashInventories.Where(i => i.Id == id).FirstOrDefault();
            if (cashInventory != null)
            {
                _context.CashInventories.Remove(cashInventory);
                _context.SaveChanges();
            }
            return Ok();
        }
    }
}
