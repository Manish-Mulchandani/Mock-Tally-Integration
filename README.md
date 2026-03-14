# Tally Integration Service

Syncs customer, invoice and payment data from a mock Tally API into MySQL and shows financial insights on a dashboard.

**Demo video:** [Watch on YouTube](https://www.youtube.com/watch?v=2pM0vr1Gom4)

## How to run

You need Node.js (v18+) and MySQL installed.

### 1. Create databases

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS mock_tally;"
mysql -u root -e "CREATE DATABASE IF NOT EXISTS tally_integration;"
```

### 2. Setup env files

```bash
cd mock-tally-api && cp .env.example .env
cd ../integration-service && cp .env.example .env
```

Edit the .env files if your mysql credentials are different.

### 3. Install dependencies

```bash
cd mock-tally-api && npm install
cd ../integration-service && npm install
```

### 4. Seed mock data

```bash
cd mock-tally-api && npm run seed
```

### 5. Start both services (two terminals)

```bash
# Terminal 1
cd mock-tally-api && npm start    # runs on port 3001

# Terminal 2
cd integration-service && npm start   # runs on port 3000
```

### 6. Sync and open dashboard

```bash
curl -X POST http://localhost:3000/sync
```

Then open [http://localhost:3000](http://localhost:3000) in browser.

## Endpoints

- POST /sync - sync data from tally
- GET /api/insights/customers - all customers with totals
- GET /api/insights/customers/:id - one customer with invoice details
- GET /api/insights/receivables/overdue - overdue unpaid invoices
- GET /api/insights/receivables/aging - aging buckets

## Design decisions

- Used tally_guid as a unique key so syncing multiple times doesnt create duplicate rows (idempotent sync)
- Payment allocations are stored in a separate table to track which payment settles which invoice, this handles partial payments properly
- Invoice status (paid/partial/unpaid) is recalculated every sync because new payments can come in anytime
- All money amounts stored as DECIMAL(15,2) instead of FLOAT to avoid rounding errors
- Cron job syncs every 6 hours automatically, POST /sync is there for manual use. We can modify the timing of cron jobs based on our requirement.
- Mock api has its own database so its closer to how a real tally server would work
- Adapter pattern used for tally api calls (tallyClient.js) so if we switch to real Tally, only that one file needs to change
- Customers are synced first before invoices and payments since they depend on customer ids

