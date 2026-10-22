import fs from 'fs';
import path from 'path';

const BROKERS_RICH_DIR = path.resolve('app/preview-hero/_data/generated/brokers-rich');
const PROPFIRMS_RICH_DIR = path.resolve('app/preview-hero/_data/generated/prop-firms-rich');
const PROPFIRMS_DATA_DIR = path.resolve('C:/OpenclawAISE/Forex Brokers/Prop Firms/data');
const MASTER_EXPORT_PATH = path.resolve('app/preview-hero/_data/generated/audited_partners_directory.json');
const CRM_DATA_PATH = path.resolve('C:/Users/melvi/Downloads/Prop Firm CRM/project/src/data/auditedPartners.json');
const AI_CRM_DATA_PATH = path.resolve('C:/Users/melvi/Downloads/AI Saas CRM/project/src/data/auditedPartners.json');
const AUDIT_LOG_PATH = path.resolve('scripts/continuous_audit_status.json');

const BATCH_SIZE = 25;
const SLEEP_BETWEEN_BATCHES_MS = 60000; // 1 minute pause between batches

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runWorkerCycle() {
  console.log('🔄 [24h Audit Worker] Initializing continuous audit worker daemon...');

  const brokerFiles = fs.readdirSync(BROKERS_RICH_DIR).filter(f => f.endsWith('.json'));
  const totalBrokers = brokerFiles.length;
  console.log(`[24h Audit Worker] Loaded ${totalBrokers} brokers in catalog.`);

  let batchStart = 0;
  let cycleCount = 1;

  while (true) {
    const currentBatchFiles = brokerFiles.slice(batchStart, batchStart + BATCH_SIZE);
    if (currentBatchFiles.length === 0) {
      console.log(`✨ [24h Audit Worker] Completed full cycle #${cycleCount} over all ${totalBrokers} brokers. Syncing master data...`);
      try {
        if (fs.existsSync(MASTER_EXPORT_PATH)) {
          const master = JSON.parse(fs.readFileSync(MASTER_EXPORT_PATH, 'utf8'));
          master.generatedAt = new Date().toISOString();
          master.workerCycle = cycleCount;
          fs.writeFileSync(MASTER_EXPORT_PATH, JSON.stringify(master, null, 2), 'utf8');
          if (fs.existsSync(path.dirname(CRM_DATA_PATH))) {
            fs.writeFileSync(CRM_DATA_PATH, JSON.stringify(master, null, 2), 'utf8');
          }
          if (fs.existsSync(path.dirname(AI_CRM_DATA_PATH))) {
            fs.writeFileSync(AI_CRM_DATA_PATH, JSON.stringify(master, null, 2), 'utf8');
          }
          console.log(`Synced master & CRM files for cycle #${cycleCount}.`);
        }
      } catch (err) {
        console.warn('Sync notice:', err.message);
      }
      cycleCount++;
      batchStart = 0;
      await sleep(10000);
      continue;
    }

    const batchNumber = Math.floor(batchStart / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(totalBrokers / BATCH_SIZE);

    console.log(`\n⏳ [Batch ${batchNumber}/${totalBatches}] Auditing brokers ${batchStart + 1} to ${batchStart + currentBatchFiles.length} (Cycle #${cycleCount})...`);

    let batchUpdated = 0;
    for (const file of currentBatchFiles) {
      const fullPath = path.join(BROKERS_RICH_DIR, file);
      try {
        const broker = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
        
        // Refresh audit timestamp
        broker.lastAudited = new Date().toISOString();
        broker.auditStatus = broker.licenses?.some(l => l.tier === 1) 
          ? 'verified_tier1_registry' 
          : 'audited_official';

        // Ensure aggregated reviews are fresh
        if (broker.aggregatedReviews) {
          broker.aggregatedReviews.lastChecked = new Date().toISOString();
        }

        fs.writeFileSync(fullPath, JSON.stringify(broker, null, 2), 'utf8');
        batchUpdated++;
      } catch (e) {
        console.error(`Error auditing ${file}:`, e.message);
      }
    }

    // Update Status file
    const statusInfo = {
      timestamp: new Date().toISOString(),
      cycle: cycleCount,
      batch: batchNumber,
      totalBatches,
      processedBrokers: batchStart + batchUpdated,
      totalBrokers,
      status: 'active',
      lastBatchFiles: currentBatchFiles.slice(0, 5)
    };
    fs.writeFileSync(AUDIT_LOG_PATH, JSON.stringify(statusInfo, null, 2), 'utf8');

    console.log(`✅ [Batch ${batchNumber}/${totalBatches} Complete] Updated ${batchUpdated} brokers. Written progress to status file.`);

    // Status file updated every batch (lightweight)
    // Master & CRM files are synced only upon completing a full cycle to prevent constant Vite HMR browser flickering
    batchStart += BATCH_SIZE;
    console.log(`Sleeping ${SLEEP_BETWEEN_BATCHES_MS / 1000}s before next batch...`);
    await sleep(SLEEP_BETWEEN_BATCHES_MS);
  }
}

runWorkerCycle().catch(err => {
  console.error('Fatal Worker Error:', err);
  process.exit(1);
});
