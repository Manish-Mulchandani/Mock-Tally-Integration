const axios = require('axios');
require('dotenv').config();

const BASE_URL = process.env.TALLY_API_BASE_URL || 'http://localhost:3001';

async function fetchLedgers() {
  const response = await axios.get(`${BASE_URL}/ledgers`);
  return response.data;
}

async function fetchSalesVouchers() {
  const response = await axios.get(`${BASE_URL}/vouchers`, { params: { type: 'sales' } });
  return response.data;
}

async function fetchReceiptVouchers() {
  const response = await axios.get(`${BASE_URL}/vouchers`, { params: { type: 'receipt' } });
  return response.data;
}

module.exports = { fetchLedgers, fetchSalesVouchers, fetchReceiptVouchers };
