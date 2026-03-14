const { DataTypes } = require('sequelize');
const sequelize = require('../db/index');

const Payment = sequelize.define('Payment', {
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
  payment_date: {
    type: DataTypes.DATEONLY
  },
  amount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0
  },
  synced_at: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'payments',
  underscored: true
});

module.exports = Payment;
