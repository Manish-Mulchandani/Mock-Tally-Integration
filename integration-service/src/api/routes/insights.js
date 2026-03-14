const express = require('express');
const { Op, fn, col, literal } = require('sequelize');
const router = express.Router();
const Customer = require('../../models/customer');
const Invoice = require('../../models/invoice');
const Payment = require('../../models/payment');
const PaymentAllocation = require('../../models/paymentAllocation');
const sequelize = require('../../db/index');

// GET /api/insights/customers
router.get('/customers', async (req, res) => {
  try {
    const customers = await Customer.findAll();
    const result = [];

    for (const customer of customers) {
      const invoices = await Invoice.findAll({ where: { customer_id: customer.id } });

      let totalInvoiced = 0;
      let totalPaid = 0;
      let overdueAmount = 0;
      let overdueCount = 0;
      const today = new Date();

      for (const inv of invoices) {
        totalInvoiced += parseFloat(inv.total_amount);

        const allocated = await PaymentAllocation.sum('allocated_amount', {
          where: { invoice_id: inv.id }
        }) || 0;
        totalPaid += allocated;

        const remaining = parseFloat(inv.total_amount) - allocated;
        if (inv.due_date && new Date(inv.due_date) < today && inv.status !== 'paid') {
          overdueAmount += remaining;
          overdueCount++;
        }
      }

      result.push({
        id: customer.id,
        name: customer.name,
        gstin: customer.gstin,
        credit_limit: parseFloat(customer.credit_limit),
        credit_days: customer.credit_days,
        total_invoiced: totalInvoiced,
        total_paid: totalPaid,
        outstanding_balance: totalInvoiced - totalPaid,
        overdue_amount: overdueAmount,
        overdue_invoices_count: overdueCount
      });
    }

    res.json(result);
  } catch (error) {
    console.error(`[insights] Error fetching customers: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/insights/customers/:id
router.get('/customers/:id', async (req, res) => {
  try {
    const customer = await Customer.findByPk(req.params.id);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const invoices = await Invoice.findAll({ where: { customer_id: customer.id } });
    const today = new Date();

    let totalInvoiced = 0;
    let totalPaid = 0;
    let overdueAmount = 0;
    let overdueCount = 0;
    const invoiceDetails = [];

    for (const inv of invoices) {
      totalInvoiced += parseFloat(inv.total_amount);

      const allocated = await PaymentAllocation.sum('allocated_amount', {
        where: { invoice_id: inv.id }
      }) || 0;
      totalPaid += allocated;

      const remaining = parseFloat(inv.total_amount) - allocated;
      if (inv.due_date && new Date(inv.due_date) < today && inv.status !== 'paid') {
        overdueAmount += remaining;
        overdueCount++;
      }

      invoiceDetails.push({
        id: inv.id,
        voucher_number: inv.voucher_number,
        invoice_date: inv.invoice_date,
        due_date: inv.due_date,
        total_amount: parseFloat(inv.total_amount),
        amount_paid: allocated,
        amount_remaining: remaining,
        status: inv.status
      });
    }

    res.json({
      id: customer.id,
      name: customer.name,
      gstin: customer.gstin,
      credit_limit: parseFloat(customer.credit_limit),
      credit_days: customer.credit_days,
      total_invoiced: totalInvoiced,
      total_paid: totalPaid,
      outstanding_balance: totalInvoiced - totalPaid,
      overdue_amount: overdueAmount,
      overdue_invoices_count: overdueCount,
      invoices: invoiceDetails
    });
  } catch (error) {
    console.error(`[insights] Error fetching customer: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/insights/receivables/overdue
router.get('/receivables/overdue', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const overdueInvoices = await Invoice.findAll({
      where: {
        due_date: { [Op.lt]: today },
        status: { [Op.ne]: 'paid' }
      },
      include: [{ model: Customer, attributes: ['name'] }]
    });

    const result = [];
    for (const inv of overdueInvoices) {
      const allocated = await PaymentAllocation.sum('allocated_amount', {
        where: { invoice_id: inv.id }
      }) || 0;

      result.push({
        invoice_id: inv.id,
        voucher_number: inv.voucher_number,
        customer_name: inv.Customer.name,
        due_date: inv.due_date,
        total_amount: parseFloat(inv.total_amount),
        amount_paid: allocated,
        amount_overdue: parseFloat(inv.total_amount) - allocated
      });
    }

    res.json(result);
  } catch (error) {
    console.error(`[insights] Error fetching overdue receivables: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/insights/receivables/aging
router.get('/receivables/aging', async (req, res) => {
  try {
    const today = new Date();

    const unpaidInvoices = await Invoice.findAll({
      where: { status: { [Op.ne]: 'paid' } }
    });

    const buckets = {
      current: { count: 0, amount: 0 },
      '1_to_30_days': { count: 0, amount: 0 },
      '31_to_60_days': { count: 0, amount: 0 },
      '61_to_90_days': { count: 0, amount: 0 },
      above_90_days: { count: 0, amount: 0 }
    };

    for (const inv of unpaidInvoices) {
      const allocated = await PaymentAllocation.sum('allocated_amount', {
        where: { invoice_id: inv.id }
      }) || 0;
      const outstanding = parseFloat(inv.total_amount) - allocated;

      if (outstanding <= 0) continue;

      const dueDate = new Date(inv.due_date);
      const daysPastDue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));

      let bucket;
      if (daysPastDue <= 0) {
        bucket = 'current';
      } else if (daysPastDue <= 30) {
        bucket = '1_to_30_days';
      } else if (daysPastDue <= 60) {
        bucket = '31_to_60_days';
      } else if (daysPastDue <= 90) {
        bucket = '61_to_90_days';
      } else {
        bucket = 'above_90_days';
      }

      buckets[bucket].count++;
      buckets[bucket].amount += outstanding;
    }

    res.json(buckets);
  } catch (error) {
    console.error(`[insights] Error fetching aging report: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
