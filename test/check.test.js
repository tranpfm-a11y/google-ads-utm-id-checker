import test from 'node:test';
import assert from 'node:assert/strict';
import { checkSuffix } from '../src/check.js';

test('campaign 42 flags a copied ID of 41', () => {
  assert.deepEqual(checkSuffix(42, 'utm_id=41'), { status: 'MISMATCH', value: '41' });
});

test('campaign 42 accepts its own ID', () => {
  assert.deepEqual(checkSuffix(42, 'utm_id=42'), { status: 'PASS' });
});

test('campaign 42 accepts the literal ValueTrack token', () => {
  assert.deepEqual(checkSuffix(42, 'utm_id={campaignid}'), { status: 'PASS' });
});

test('other tokens and compound values stay open', () => {
  for (const value of ['{adgroupid}', '{_campaign}', '{CAMPAIGNID}', '42{device}', '{campaignid}-copy', '%7Bcampaignid%7D']) {
    assert.equal(checkSuffix(42, 'utm_id=' + value).status, 'REVIEW', value);
  }
});

test('absent suffixes and unrelated keys are skipped', () => {
  for (const suffix of [null, undefined, '', 'utm_campaign=41', 'UTM_ID=41', 'old_utm_id=41&utm_id2=41', 'note=utm_id=41']) {
    assert.deepEqual(checkSuffix(42, suffix), { status: 'SKIP' });
  }
});

test('finds the exact key between other parameters', () => {
  assert.deepEqual(checkSuffix('42', 'utm_source=x&utm_id=41&device={device}'), {
    status: 'MISMATCH', value: '41'
  });
  assert.equal(checkSuffix('42', '?utm_id=42&utm_medium=cpc').status, 'PASS');
});

test('a repeated key has no assumed winner', () => {
  for (const suffix of ['utm_id=41&utm_id=42', 'utm_id=&utm_id=42', 'utm_id=42&utm%5Fid=42']) {
    assert.deepEqual(checkSuffix(42, suffix), { status: 'REVIEW', reason: 'duplicate utm_id' });
  }
});

test('empty, malformed and non-numeric values need review', () => {
  for (const suffix of ['utm_id', 'utm_id=', 'utm_id=%FF', 'utm_id=42=41', 'utm_id=4.2e1', 'utm_id=spring']) {
    assert.deepEqual(checkSuffix(42, suffix), { status: 'REVIEW', reason: 'unresolved utm_id' });
  }
});

test('decodes individual components only once', () => {
  assert.equal(checkSuffix(42, 'ref=a%26utm_id%3D41').status, 'SKIP');
  assert.equal(checkSuffix(42, '%XX=0&utm%5Fid=%34%32').status, 'PASS');
  assert.equal(checkSuffix(42, 'utm_id=%2534%2532').status, 'REVIEW');
});

test('compares exact decimal strings without rounding or stripping zeros', () => {
  assert.equal(checkSuffix(42, 'utm_id=042').status, 'MISMATCH');
  assert.equal(checkSuffix('9007199254740993', 'utm_id=9007199254740992').status, 'MISMATCH');
});
