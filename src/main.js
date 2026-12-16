import { checkSuffix } from './check.js';

function main() {
  const rows = AdsApp.search(
    'SELECT campaign.id, campaign.final_url_suffix FROM campaign ' +
    "WHERE campaign.status IN ('ENABLED', 'PAUSED')"
  );
  const counts = { MISMATCH: 0, REVIEW: 0, PASS: 0, SKIP: 0 };
  for (const { campaign } of rows) {
    const result = checkSuffix(campaign.id, campaign.finalUrlSuffix);
    counts[result.status]++;
    if (result.status === 'MISMATCH') {
      console.log(`MISMATCH | campaign ${campaign.id} | utm_id=${result.value}`);
    } else if (result.status === 'REVIEW') {
      console.log(`REVIEW | campaign ${campaign.id} | ${result.reason}`);
    }
  }
  console.log(`MISMATCH ${counts.MISMATCH} | REVIEW ${counts.REVIEW} | PASS ${counts.PASS} | SKIP ${counts.SKIP}`);
}
