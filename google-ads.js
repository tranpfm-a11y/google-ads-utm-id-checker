// Google Ads utm_id Checker v1.0.0 | Nam Tran | MIT
// https://nam-tran.de/google-ads-audit/
// Paste this entire file into Google Ads Scripts. Read-only.

// Split before decoding so an encoded ampersand cannot introduce a parameter.
function decodePart(part) {
  try {
    return decodeURIComponent(part);
  } catch {
    return null;
  }
}

function checkSuffix(campaignId, suffix) {
  let rawValue;
  for (const pair of (suffix || '').replace(/^\?/, '').split('&')) {
    const separator = pair.indexOf('=');
    const key = separator < 0 ? pair : pair.slice(0, separator);
    if (decodePart(key) !== 'utm_id') continue;
    if (rawValue !== undefined) return { status: 'REVIEW', reason: 'duplicate utm_id' };
    rawValue = separator < 0 ? '' : pair.slice(separator + 1);
  }

  if (rawValue === undefined) return { status: 'SKIP' };
  if (rawValue === '{campaignid}') return { status: 'PASS' };

  const value = decodePart(rawValue);
  if (!value || !/^[0-9]+$/.test(value)) {
    return { status: 'REVIEW', reason: 'unresolved utm_id' };
  }
  // Compare decimal strings to preserve long IDs and leading zeros.
  if (value === String(campaignId)) return { status: 'PASS' };
  return { status: 'MISMATCH', value };
}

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
