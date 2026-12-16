// Inline the one local module for the Google Ads script editor.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const { version, author, homepage } = JSON.parse(read('package.json'));
const checker = read('src/check.js').replace(/^export /m, '').trimEnd();
const script = read('src/main.js').replace("import { checkSuffix } from './check.js';", () => checker);

export const bundle = `// Google Ads utm_id Checker v${version} | ${author} | MIT
// ${homepage}
// Paste this entire file into Google Ads Scripts. Read-only.

${script}`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(new URL('google-ads.js', import.meta.url), bundle);
}
