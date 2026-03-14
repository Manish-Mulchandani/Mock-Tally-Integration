require('dotenv').config();
const path = require('path');
const express = require('express');
const sequelize = require('./db/index');
const Customer = require('./models/customer');
const Invoice = require('./models/invoice');
const Payment = require('./models/payment');
const PaymentAllocation = require('./models/paymentAllocation');
const syncRoutes = require('./api/routes/sync');
const insightsRoutes = require('./api/routes/insights');
const { startCronJob } = require('./scheduler/cronJob');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Set up associations
Customer.hasMany(Invoice, { foreignKey: 'customer_id' });
Invoice.belongsTo(Customer, { foreignKey: 'customer_id' });

Customer.hasMany(Payment, { foreignKey: 'customer_id' });
Payment.belongsTo(Customer, { foreignKey: 'customer_id' });

Payment.hasMany(PaymentAllocation, { foreignKey: 'payment_id' });
PaymentAllocation.belongsTo(Payment, { foreignKey: 'payment_id' });

Invoice.hasMany(PaymentAllocation, { foreignKey: 'invoice_id' });
PaymentAllocation.belongsTo(Invoice, { foreignKey: 'invoice_id' });

// Routes
app.use('/', syncRoutes);
app.use('/api/insights', insightsRoutes);

async function start() {
  try {
    await sequelize.authenticate();
    console.log('[db] MySQL connection established');

    await sequelize.sync({ alter: true });
    console.log('[db] Models synchronized');

    startCronJob();

    app.listen(PORT, () => {
      console.log(`Integration Service running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`[startup] Failed to start: ${error.message}`);
    process.exit(1);
  }
}

start();

module.exports = app;
