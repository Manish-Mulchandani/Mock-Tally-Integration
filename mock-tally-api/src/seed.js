const sequelize = require('./db/index');
const Ledger = require('./models/Ledger');
const Voucher = require('./models/Voucher');
const BillAllocation = require('./models/BillAllocation');

const ledgers = [
  { guid: "LED-001", name: "Raj Traders", parent: "Sundry Debtors", gstin: "29ABCDE1234F1Z5", address: "Bengaluru, Karnataka", credit_limit: 100000, credit_days: 30, opening_balance: 5000 },
  { guid: "LED-002", name: "Sharma Enterprises", parent: "Sundry Debtors", gstin: "07FGHIJ5678K2L6", address: "New Delhi, Delhi", credit_limit: 200000, credit_days: 45, opening_balance: 12000 },
  { guid: "LED-003", name: "Patel & Sons", parent: "Sundry Debtors", gstin: "24KLMNO9012P3Q7", address: "Ahmedabad, Gujarat", credit_limit: 150000, credit_days: 30, opening_balance: 0 },
  { guid: "LED-004", name: "Gupta Distributors", parent: "Sundry Debtors", gstin: "09RSTUV3456W4X8", address: "Lucknow, Uttar Pradesh", credit_limit: 75000, credit_days: 15, opening_balance: 8000 },
  { guid: "LED-005", name: "Reddy Industries", parent: "Sundry Debtors", gstin: "36WXYZA7890B5C9", address: "Hyderabad, Telangana", credit_limit: 250000, credit_days: 60, opening_balance: 20000 }
];

const salesVouchers = [
  { guid: "SAL-001", voucher_number: "SAL/2025-26/001", voucher_type: "Sales", date: "2026-01-10", party_ledger: "Raj Traders", narration: "Against PO #1234", total_amount: 59000, tax_amount: 9000, due_date: "2026-02-09", bill_allocations: [{ bill_name: "SAL/2025-26/001", bill_type: "New Ref", amount: 59000 }] },
  { guid: "SAL-002", voucher_number: "SAL/2025-26/002", voucher_type: "Sales", date: "2026-02-20", party_ledger: "Raj Traders", narration: "Against PO #1280", total_amount: 35000, tax_amount: 5357, due_date: "2026-03-22", bill_allocations: [{ bill_name: "SAL/2025-26/002", bill_type: "New Ref", amount: 35000 }] },
  { guid: "SAL-003", voucher_number: "SAL/2025-26/003", voucher_type: "Sales", date: "2026-01-15", party_ledger: "Sharma Enterprises", narration: "Bulk order - Q1 supply", total_amount: 120000, tax_amount: 18305, due_date: "2026-03-01", bill_allocations: [{ bill_name: "SAL/2025-26/003", bill_type: "New Ref", amount: 120000 }] },
  { guid: "SAL-004", voucher_number: "SAL/2025-26/004", voucher_type: "Sales", date: "2026-03-01", party_ledger: "Sharma Enterprises", narration: "Against PO #2050", total_amount: 45000, tax_amount: 6864, due_date: "2026-04-15", bill_allocations: [{ bill_name: "SAL/2025-26/004", bill_type: "New Ref", amount: 45000 }] },
  { guid: "SAL-005", voucher_number: "SAL/2025-26/005", voucher_type: "Sales", date: "2025-12-05", party_ledger: "Patel & Sons", narration: "Monthly supply - Dec 2025", total_amount: 78000, tax_amount: 11898, due_date: "2026-01-04", bill_allocations: [{ bill_name: "SAL/2025-26/005", bill_type: "New Ref", amount: 78000 }] },
  { guid: "SAL-006", voucher_number: "SAL/2025-26/006", voucher_type: "Sales", date: "2026-02-28", party_ledger: "Patel & Sons", narration: "Against PO #3100", total_amount: 22000, tax_amount: 3356, due_date: "2026-03-30", bill_allocations: [{ bill_name: "SAL/2025-26/006", bill_type: "New Ref", amount: 22000 }] },
  { guid: "SAL-007", voucher_number: "SAL/2025-26/007", voucher_type: "Sales", date: "2025-12-15", party_ledger: "Gupta Distributors", narration: "Against PO #890", total_amount: 41000, tax_amount: 6254, due_date: "2025-12-30", bill_allocations: [{ bill_name: "SAL/2025-26/007", bill_type: "New Ref", amount: 41000 }] },
  { guid: "SAL-008", voucher_number: "SAL/2025-26/008", voucher_type: "Sales", date: "2026-02-01", party_ledger: "Gupta Distributors", narration: "February order", total_amount: 63000, tax_amount: 9610, due_date: "2026-02-16", bill_allocations: [{ bill_name: "SAL/2025-26/008", bill_type: "New Ref", amount: 63000 }] },
  { guid: "SAL-009", voucher_number: "SAL/2025-26/009", voucher_type: "Sales", date: "2025-11-20", party_ledger: "Reddy Industries", narration: "Annual contract - Phase 1", total_amount: 185000, tax_amount: 28220, due_date: "2026-01-19", bill_allocations: [{ bill_name: "SAL/2025-26/009", bill_type: "New Ref", amount: 185000 }] },
  { guid: "SAL-010", voucher_number: "SAL/2025-26/010", voucher_type: "Sales", date: "2026-02-10", party_ledger: "Reddy Industries", narration: "Annual contract - Phase 2", total_amount: 95000, tax_amount: 14492, due_date: "2026-04-11", bill_allocations: [{ bill_name: "SAL/2025-26/010", bill_type: "New Ref", amount: 95000 }] }
];

const receiptVouchers = [
  { guid: "RCP-001", voucher_number: "RCP/2025-26/001", voucher_type: "Receipt", date: "2026-02-05", party_ledger: "Raj Traders", amount: 59000, bill_allocations: [{ bill_name: "SAL/2025-26/001", bill_type: "Against Ref", amount: 59000 }] },
  { guid: "RCP-002", voucher_number: "RCP/2025-26/002", voucher_type: "Receipt", date: "2026-03-10", party_ledger: "Raj Traders", amount: 15000, bill_allocations: [{ bill_name: "SAL/2025-26/002", bill_type: "Against Ref", amount: 15000 }] },
  { guid: "RCP-003", voucher_number: "RCP/2025-26/003", voucher_type: "Receipt", date: "2026-02-28", party_ledger: "Sharma Enterprises", amount: 120000, bill_allocations: [{ bill_name: "SAL/2025-26/003", bill_type: "Against Ref", amount: 120000 }] },
  { guid: "RCP-004", voucher_number: "RCP/2025-26/004", voucher_type: "Receipt", date: "2025-12-28", party_ledger: "Patel & Sons", amount: 50000, bill_allocations: [{ bill_name: "SAL/2025-26/005", bill_type: "Against Ref", amount: 50000 }] },
  { guid: "RCP-005", voucher_number: "RCP/2025-26/005", voucher_type: "Receipt", date: "2025-12-28", party_ledger: "Gupta Distributors", amount: 41000, bill_allocations: [{ bill_name: "SAL/2025-26/007", bill_type: "Against Ref", amount: 41000 }] },
  { guid: "RCP-006", voucher_number: "RCP/2025-26/006", voucher_type: "Receipt", date: "2026-02-14", party_ledger: "Gupta Distributors", amount: 20000, bill_allocations: [{ bill_name: "SAL/2025-26/008", bill_type: "Against Ref", amount: 20000 }] },
  { guid: "RCP-007", voucher_number: "RCP/2025-26/007", voucher_type: "Receipt", date: "2026-01-15", party_ledger: "Reddy Industries", amount: 100000, bill_allocations: [{ bill_name: "SAL/2025-26/009", bill_type: "Against Ref", amount: 100000 }] }
];

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
    console.log('[seed] Tables created');

    await Ledger.bulkCreate(ledgers);
    console.log(`[seed] Inserted ${ledgers.length} ledgers`);

    const allVouchers = [...salesVouchers, ...receiptVouchers];
    for (const v of allVouchers) {
      const { bill_allocations, ...voucherData } = v;
      const created = await Voucher.create(voucherData);
      if (bill_allocations && bill_allocations.length > 0) {
        await BillAllocation.bulkCreate(
          bill_allocations.map(a => ({ ...a, voucher_id: created.id }))
        );
      }
    }
    console.log(`[seed] Inserted ${salesVouchers.length} sales + ${receiptVouchers.length} receipt vouchers with allocations`);

    console.log('[seed] Done');
    process.exit(0);
  } catch (error) {
    console.error('[seed] Error:', error.message);
    process.exit(1);
  }
}

seed();
