import test from 'node:test';
import assert from 'node:assert/strict';
import { bundle } from '../build.js';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const script = read('google-ads.js');

test('the paste-ready script is built from the tested source', () => {
  assert.equal(script, bundle);
});

// Expose only the read query and a log. No Google account or network is needed.
function preview(campaigns) {
  const queries = [];
  const lines = [];
  runInNewContext(script + '\nmain();', {
    AdsApp: {
      search(query) {
        queries.push(query);
        return campaigns.map(campaign => ({ campaign: Object.freeze(campaign) }));
      }
    },
    console: { log: line => lines.push(line) }
  });
  assert.deepEqual(queries, [
    "SELECT campaign.id, campaign.final_url_suffix FROM campaign WHERE campaign.status IN ('ENABLED', 'PAUSED')"
  ]);
  return lines.join('\n') + '\n';
}

test('the standalone script reproduces the fictional example without leaking other parameters', () => {
  const output = preview([
    { id: '42', finalUrlSuffix: 'utm_source=fictional&utm_id=41' },
    { id: '43', finalUrlSuffix: 'utm_id=43' },
    { id: '44', finalUrlSuffix: 'utm_id={campaignid}' },
    { id: '45', finalUrlSuffix: 'utm_id={_custom}' },
    { id: '46', finalUrlSuffix: 'utm_medium=cpc' }
  ]);
  assert.equal(output, read('examples/output.txt'));
});

test('ambiguous data is counted without logging raw values', () => {
  assert.equal(preview([
    { id: 47, finalUrlSuffix: 'utm_id=private&utm_id=47' },
    { id: 48, finalUrlSuffix: 'utm_id=private' },
    { id: 49 }
  ]), 'REVIEW | campaign 47 | duplicate utm_id\nREVIEW | campaign 48 | unresolved utm_id\nMISMATCH 0 | REVIEW 2 | PASS 0 | SKIP 1\n');
});

test('an empty result still gets a summary', () => {
  assert.equal(preview([]), 'MISMATCH 0 | REVIEW 0 | PASS 0 | SKIP 0\n');
});
