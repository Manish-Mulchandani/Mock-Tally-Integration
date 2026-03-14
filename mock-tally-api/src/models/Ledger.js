const { DataTypes } = require('sequelize');
const sequelize = require('../db/index');

const Ledger = sequelize.define('Ledger', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  guid: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  parent: { type: DataTypes.STRING, defaultValue: 'Sundry Debtors' },
  gstin: { type: DataTypes.STRING },
  address: { type: DataTypes.STRING },
  credit_limit: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
  credit_days: { type: DataTypes.INTEGER, defaultValue: 0 },
  opening_balance: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 }
}, { tableName: 'ledgers', underscored: true });

module.exports = Ledger;
