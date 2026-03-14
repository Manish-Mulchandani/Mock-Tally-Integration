const { DataTypes } = require('sequelize');
const sequelize = require('../db/index');

const Customer = sequelize.define('Customer', {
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
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  gstin: {
    type: DataTypes.STRING
  },
  address: {
    type: DataTypes.STRING
  },
  credit_limit: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0
  },
  credit_days: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  opening_balance: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0
  },
  synced_at: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'customers',
  underscored: true
});

module.exports = Customer;
