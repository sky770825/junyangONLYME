#!/usr/bin/env node
/**
 * 自動從 flyjung168 詳情頁抓取「標題 → 物件編號」對照，寫入 flyjung-listing-number-map.json。
 * 再依 property-data.js 的標題做比對，產出精選物件標題 → 物件編號 對照表。
 *
 * 使用方式: node scripts/fetch-flyjung-listing-numbers.mjs
 * 環境變數: FLYJUNG_IMAGE_BASE（可選，預設 https://flyjung168.pages.dev）
 */
import 'dotenv/config';
import fs from 'fs';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const baseUrl = (process.env.FLYJUNG_IMAGE_BASE || 'https://flyjung168.pages.dev').replace(/\/$/, '');
const detailUrl = (num) => `${baseUrl}/property-detail.html?number=${num}`;

const PREFIXES = ['TW', 'TH', 'FO', 'SU'];
const MAX_PER_PREFIX = 35;

const GENERIC_TITLES = ['物件詳細資訊', '住商不動產', '精選物件'];

/** 從 <title> 擷取物件名稱（去掉 " - 780萬 | 住商不動產" 等） */
function parseListingNameFromTitle(pageTitle) {
  if (!pageTitle || typeof pageTitle !== 'string') return null;
  const t = pageTitle.trim();
  const beforePipe = t.split('|')[0].trim();
  const beforeDash = beforePipe.split(/\s+-\s+/)[0].trim();
  if (!beforeDash || beforeDash.length < 2) return null;
  if (GENERIC_TITLES.some((g) => beforeDash === g || beforeDash.startsWith(g))) return null;
  return beforeDash;
}

/** 取得單一詳情頁 HTML（只取 <title> 部分，減少流量） */
async function fetchDetailTitle(number) {
  try {
    const res = await fetch(detailUrl(number), {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ListingNumberBot/1.0)' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = match ? match[1].trim() : null;
    return title ? parseListingNameFromTitle(title) : null;
  } catch {
    return null;
  }
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

/** 掃描所有編號，回傳 Map( 頁面標題 → 物件編號 )；同一前綴連續 3 次無結果則停止該前綴。 */
async function fetchAllListingTitles() {
  const titleToNumber = new Map();
  for (const prefix of PREFIXES) {
    let emptyCount = 0;
    for (let i = 1; i <= MAX_PER_PREFIX; i++) {
      const num = `${prefix}${String(i).padStart(5, '0')}`;
      const name = await fetchDetailTitle(num);
      await delay(150);
      if (name) {
        emptyCount = 0;
        titleToNumber.set(name, num);
        process.stdout.write(`  ${num} → ${name.length > 35 ? name.slice(0, 35) + '…' : name}\n`);
      } else {
        emptyCount++;
        if (emptyCount >= 3) break;
      }
    }
  }
  return titleToNumber;
}

/** 我們的標題與 flyjung 標題比對：完全一致，或一方為另一方前綴（含去掉副標） */
function findBestMatch(ourTitle, fetchedTitleToNumber) {
  const exact = fetchedTitleToNumber.get(ourTitle);
  if (exact) return exact;
  const ourBase = ourTitle.split(/\s*[｜|]\s*/)[0].replace(/\s+/g, ' ').trim();
  const ourNorm = ourTitle.replace(/\s+/g, ' ').trim();
  for (const [fetchedTitle, num] of fetchedTitleToNumber) {
    const fetchedNorm = fetchedTitle.replace(/\s+/g, ' ').trim();
    if (ourNorm === fetchedNorm) return num;
    if (ourBase === fetchedNorm || fetchedNorm === ourBase) return num;
    if (fetchedNorm.startsWith(ourBase) || ourBase.startsWith(fetchedNorm)) return num;
    if (fetchedNorm.startsWith(ourNorm) || ourNorm.startsWith(fetchedNorm)) return num;
    if (fetchedNorm.includes(ourBase) || ourNorm.includes(fetchedNorm)) return num;
  }
  return null;
}

async function main() {
  console.log('📡 從 flyjung168 抓取詳情頁標題…\n');
  const titleToNumber = await fetchAllListingTitles();
  console.log(`\n✅ 共取得 ${titleToNumber.size} 筆標題 → 編號\n`);

  const junyang666Path = process.env.JUNYANG666_PATH || path.join(__dirname, '..', '..', 'junyang666-main');
  const propertyDataPath = path.join(junyang666Path, 'property-data.js');
  let properties = [];
  try {
    const data = require(propertyDataPath);
    properties = data?.properties || data?.listings || [];
  } catch (e) {
    console.warn('⚠️ 無法讀取 property-data.js，僅輸出 flyjung 抓到的對照');
  }

  const output = {
    _comment: 'flyjung168 物件編號對照（由 fetch-flyjung-listing-numbers.mjs 自動產生）。鍵＝精選物件標題，值＝flyjung168 物件編號。',
  };
  for (const prop of properties) {
    const title = (prop.title || '').toString().trim();
    if (!title) continue;
    const num = findBestMatch(title, titleToNumber);
    if (num) output[title] = num;
  }

  const outPath = path.join(__dirname, 'flyjung-listing-number-map.json');
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf8');
  console.log(`📝 已寫入 ${outPath}`);
  console.log(`   對照筆數: ${Object.keys(output).filter((k) => !k.startsWith('_')).length}`);
}

main().catch((e) => {
  console.error('❌', e.message);
  process.exit(1);
});
