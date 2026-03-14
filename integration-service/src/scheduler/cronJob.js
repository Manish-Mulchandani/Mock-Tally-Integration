const cron = require('node-cron');
const { syncAll } = require('../sync/syncService');

function startCronJob() {
  const schedule = process.env.SYNC_CRON_SCHEDULE || '0 */6 * * *';

  cron.schedule(schedule, async () => {
    const timestamp = new Date().toISOString();
    console.log(`[cron] Sync started at ${timestamp}`);
    try {
      const result = await syncAll();
      console.log(`[cron] Sync completed at ${new Date().toISOString()} — Duration: ${result.duration_ms}ms`, result.synced);
    } catch (error) {
      console.error(`[cron] Sync failed at ${new Date().toISOString()}: ${error.message}`);
    }
  });

  console.log(`[cron] Scheduled sync job with pattern: ${schedule}`);
}

module.exports = { startCronJob };
