const { DataTypes } = require('sequelize');
const sequelize = require('../db/index');

const Invoice = sequelize.define('Invoice', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  tally_guid: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  voucher_number: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  customer_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'customers',
      key: 'id'
    }
  },
  invoice_date: {
    type: DataTypes.DATEONLY
  },
  due_date: {
    type: DataTypes.DATEONLY
  },
  total_amount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0
  },
  tax_amount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0
  },
  narration: {
    type: DataTypes.TEXT
  },
  status: {
    type: DataTypes.ENUM('unpaid', 'partial', 'paid'),
    defaultValue: 'unpaid'
  },
  synced_at: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'invoices',
  underscored: true
});

module.exports = Invoice;
