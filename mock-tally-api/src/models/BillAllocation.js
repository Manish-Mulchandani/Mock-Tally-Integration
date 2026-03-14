const { DataTypes } = require('sequelize');
const sequelize = require('../db/index');
const Voucher = require('./Voucher');

const BillAllocation = sequelize.define('BillAllocation', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  voucher_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'vouchers', key: 'id' }
  },
  bill_name: { type: DataTypes.STRING, allowNull: false },
  bill_type: { type: DataTypes.STRING, allowNull: false },
  amount: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 }
}, { tableName: 'bill_allocations', underscored: true });

Voucher.hasMany(BillAllocation, { foreignKey: 'voucher_id', as: 'bill_allocations' });
BillAllocation.belongsTo(Voucher, { foreignKey: 'voucher_id' });

module.exports = BillAllocation;
