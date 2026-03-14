const { DataTypes } = require('sequelize');
const sequelize = require('../db/index');

const Voucher = sequelize.define('Voucher', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  guid: { type: DataTypes.STRING, unique: true, allowNull: false },
  voucher_number: { type: DataTypes.STRING, allowNull: false },
  voucher_type: { type: DataTypes.ENUM('Sales', 'Receipt'), allowNull: false },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  party_ledger: { type: DataTypes.STRING, allowNull: false },
  narration: { type: DataTypes.TEXT },
  total_amount: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
  tax_amount: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
  amount: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
  due_date: { type: DataTypes.DATEONLY }
}, { tableName: 'vouchers', underscored: true });

module.exports = Voucher;
