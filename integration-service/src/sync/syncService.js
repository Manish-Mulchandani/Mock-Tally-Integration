const { fetchLedgers, fetchSalesVouchers, fetchReceiptVouchers } = require('../adapter/tallyClient');
const Customer = require('../models/customer');
const Invoice = require('../models/invoice');
const Payment = require('../models/payment');
const PaymentAllocation = require('../models/paymentAllocation');
const sequelize = require('../db/index');

async function syncAll() {
  const start = Date.now();
  const summary = { customers: 0, invoices: 0, payments: 0 };

  // 1. Sync customers (ledgers)
  const ledgers = await fetchLedgers();
  for (const ledger of ledgers) {
    await Customer.upsert({
      tally_guid: ledger.guid,
      name: ledger.name,
      gstin: ledger.gstin,
      address: ledger.address,
      credit_limit: ledger.credit_limit,
      credit_days: ledger.credit_days,
      opening_balance: ledger.opening_balance,
      synced_at: new Date()
    });
    summary.customers++;
  }

  // Build a name-to-id lookup for customers
  const allCustomers = await Customer.findAll();
  const customerByName = {};
  for (const c of allCustomers) {
    customerByName[c.name] = c.id;
  }

  // 2. Sync invoices (sales vouchers)
  const salesVouchers = await fetchSalesVouchers();
  for (const voucher of salesVouchers) {
    const customerId = customerByName[voucher.party_ledger];
    if (!customerId) {
      console.warn(`[sync] Skipping invoice ${voucher.guid}: customer "${voucher.party_ledger}" not found`);
      continue;
    }
    await Invoice.upsert({
      tally_guid: voucher.guid,
      voucher_number: voucher.voucher_number,
      customer_id: customerId,
      invoice_date: voucher.date,
      due_date: voucher.due_date,
      total_amount: voucher.total_amount,
      tax_amount: voucher.tax_amount,
      narration: voucher.narration,
      synced_at: new Date()
    });
    summary.invoices++;
  }

  // Build voucher_number-to-id lookup for invoices
  const allInvoices = await Invoice.findAll();
  const invoiceByVoucherNumber = {};
  for (const inv of allInvoices) {
    invoiceByVoucherNumber[inv.voucher_number] = inv.id;
  }

  // 3. Sync payments (receipt vouchers) and allocations
  const receiptVouchers = await fetchReceiptVouchers();
  for (const receipt of receiptVouchers) {
    const customerId = customerByName[receipt.party_ledger];
    if (!customerId) {
      console.warn(`[sync] Skipping payment ${receipt.guid}: customer "${receipt.party_ledger}" not found`);
      continue;
    }

    const [payment] = await Payment.upsert({
      tally_guid: receipt.guid,
      voucher_number: receipt.voucher_number,
      customer_id: customerId,
      payment_date: receipt.date,
      amount: receipt.amount,
      synced_at: new Date()
    });

    // Get the payment record (upsert may return differently across dialects)
    const paymentRecord = await Payment.findOne({ where: { tally_guid: receipt.guid } });

    // 4. Upsert bill allocations
    if (receipt.bill_allocations && receipt.bill_allocations.length > 0) {
      for (const alloc of receipt.bill_allocations) {
        const invoiceId = invoiceByVoucherNumber[alloc.bill_name];
        if (!invoiceId) {
          console.warn(`[sync] Skipping allocation: invoice "${alloc.bill_name}" not found for payment ${receipt.guid}`);
          continue;
        }

        // Use findOrCreate + update pattern for idempotent allocation upsert
        const [allocation, created] = await PaymentAllocation.findOrCreate({
          where: {
            payment_id: paymentRecord.id,
            invoice_id: invoiceId
          },
          defaults: {
            allocated_amount: alloc.amount
          }
        });

        if (!created) {
          await allocation.update({ allocated_amount: alloc.amount });
        }
      }
    }

    summary.payments++;
  }

  // 5. Recompute invoice statuses
  for (const invoice of allInvoices) {
    const totalAllocated = await PaymentAllocation.sum('allocated_amount', {
      where: { invoice_id: invoice.id }
    }) || 0;

    let status;
    if (totalAllocated <= 0) {
      status = 'unpaid';
    } else if (totalAllocated >= parseFloat(invoice.total_amount)) {
      status = 'paid';
    } else {
      status = 'partial';
    }

    await invoice.update({ status });
  }

  const duration_ms = Date.now() - start;
  return { success: true, synced: summary, duration_ms };
}

module.exports = { syncAll };
