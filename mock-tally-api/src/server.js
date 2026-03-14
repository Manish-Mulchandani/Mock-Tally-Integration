require('dotenv').config();
const express = require('express');
const sequelize = require('./db/index');
const Ledger = require('./models/Ledger');
const Voucher = require('./models/Voucher');
const BillAllocation = require('./models/BillAllocation');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

app.get('/ledgers', async (req, res) => {
  try {
    const ledgers = await Ledger.findAll({
      attributes: ['guid', 'name', 'parent', 'gstin', 'address', 'credit_limit', 'credit_days', 'opening_balance']
    });
    res.json(ledgers.map(l => ({
      guid: l.guid,
      name: l.name,
      parent: l.parent,
      gstin: l.gstin,
      address: l.address,
      credit_limit: parseFloat(l.credit_limit),
      credit_days: l.credit_days,
      opening_balance: parseFloat(l.opening_balance)
    })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/vouchers', async (req, res) => {
  const type = req.query.type;

  if (type === 'sales') {
    try {
      const vouchers = await Voucher.findAll({
        where: { voucher_type: 'Sales' },
        include: [{ model: BillAllocation, as: 'bill_allocations', attributes: ['bill_name', 'bill_type', 'amount'] }]
      });
      const result = vouchers.map(v => ({
        guid: v.guid,
        voucher_number: v.voucher_number,
        voucher_type: v.voucher_type,
        date: v.date,
        party_ledger: v.party_ledger,
        narration: v.narration,
        total_amount: parseFloat(v.total_amount),
        tax_amount: parseFloat(v.tax_amount),
        due_date: v.due_date,
        bill_allocations: v.bill_allocations.map(a => ({
          bill_name: a.bill_name,
          bill_type: a.bill_type,
          amount: parseFloat(a.amount)
        }))
      }));
      return res.json(result);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (type === 'receipt') {
    try {
      const vouchers = await Voucher.findAll({
        where: { voucher_type: 'Receipt' },
        include: [{ model: BillAllocation, as: 'bill_allocations', attributes: ['bill_name', 'bill_type', 'amount'] }]
      });
      const result = vouchers.map(v => ({
        guid: v.guid,
        voucher_number: v.voucher_number,
        voucher_type: v.voucher_type,
        date: v.date,
        party_ledger: v.party_ledger,
        amount: parseFloat(v.amount),
        bill_allocations: v.bill_allocations.map(a => ({
          bill_name: a.bill_name,
          bill_type: a.bill_type,
          amount: parseFloat(a.amount)
        }))
      }));
      return res.json(result);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(400).json({ error: 'Query parameter "type" must be "sales" or "receipt".' });
});

async function start() {
  try {
    await sequelize.authenticate();
    console.log('[db] MySQL connection established');

    await sequelize.sync({ alter: true });
    console.log('[db] Models synchronized');

    app.listen(PORT, () => {
      console.log(`Mock Tally API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`[startup] Failed to start: ${error.message}`);
    process.exit(1);
  }
}

start();

module.exports = app;
