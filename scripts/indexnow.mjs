// Tells IndexNow engines (Bing, Yandex, Naver, Seznam...) about every URL in the built sitemap.
// Run after a production deploy: `node scripts/indexnow.mjs` (add --dry-run to only print).
import { readFileSync, readdirSync } from 'node:fs';

const HOST = 'typingbull.com';
const dryRun = process.argv.includes('--dry-run');

// The key is the name of the one 32-hex-char .txt file in public/ (IndexNow checks https://HOST/KEY.txt).
const keyFile = readdirSync('public').find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('IndexNow key file public/<32 hex>.txt not found');
const key = keyFile.slice(0, -4);

const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (urlList.length === 0) throw new Error('No <loc> entries in dist/sitemap.xml; run the build first');

const body = { host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList };

if (dryRun) {
  console.log(`IndexNow dry run: ${urlList.length} URLs, key ${key}`);
} else {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });
  // 200 = accepted, 202 = accepted while the key is still being checked.
  console.log(`IndexNow: ${res.status} for ${urlList.length} URLs`);
  if (res.status >= 300) {
    console.error(await res.text());
    process.exitCode = 1;
  }
}
