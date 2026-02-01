#!/usr/bin/env node
/**
 * 從 Supabase Storage 的 bucket「junyang666」、路徑「properties」讀取物件照片，
 * 依「網站編號」（property-data.js 的 number 欄位）對應 slug，同步到 junyang.listings。
 *
 * Storage 結構（網站編號 = 資料夾名稱）:
 *   junyang666/properties/external/<房型代碼>/<物件編號>/<圖片>
 *   junyang666/properties/internal/<房型代碼>/<物件編號>/<圖片>
 * 物件編號與 property-data.js 的 number 一致，例: 2-1, 2-2, 3-1, 4-5。
 *
 * 環境變數: DATABASE_URL, SUPABASE_SYNC_URL, SUPABASE_SYNC_KEY, JUNYANG666_PATH（可選）
 */
import 'dotenv/config';
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const connectionString = process.env.DATABASE_URL;
const supabaseUrl = process.env.SUPABASE_SYNC_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SYNC_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const junyang666Path = process.env.JUNYANG666_PATH || path.join(__dirname, '..', '..', 'junyang666-main');

const BUCKET = 'junyang666';
const PREFIX = 'properties';

if (!connectionString) {
  console.error('❌ 請在 .env 設定 DATABASE_URL');
  process.exit(1);
}
if (!supabaseUrl || !supabaseKey) {
  console.error('❌ 請在 .env 設定 SUPABASE_SYNC_URL 與 SUPABASE_SYNC_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const pool = new pg.Pool({ connectionString });

/** 房型 type → Storage 前綴（與 Supabase 資料夾命名一致） */
const TYPE_PREFIX = { '2房': 'tw', '3房': 'th', '4房': 'fo', '套房': 'st', '別墅': 'vi', '透天': 'tt' };

/** 從 property-data.js 建立兩種對照：1) number→slug  2) Storage 資料夾名（tw00001 等）→ slug */
function buildMappingsFromSource() {
  const propertyDataPath = path.join(junyang666Path, 'property-data.js');
  try {
    const data = require(propertyDataPath);
    const list = data?.properties || data?.listings || [];
    const numberToSlug = {};
    const folderToSlug = {};
    const typeIndex = {};
    for (const prop of list) {
      const num = prop.number != null ? String(prop.number).trim() : '';
      const rawSlug = (prop.id || prop.number || '').toString();
      const slug = rawSlug.replace(/_/g, '-');
      if (num && slug) numberToSlug[num] = slug;
      const type = (prop.type || '').trim();
      const prefix = TYPE_PREFIX[type] || type.slice(0, 2).toLowerCase();
      const idx = (typeIndex[prefix] = (typeIndex[prefix] || 0) + 1);
      const folderKey = `${prefix}${String(idx).padStart(5, '0')}`;
      folderToSlug[folderKey] = slug;
      if (type === '透天' && /^tt-?\d+$/i.test(num)) folderToSlug[`tt-${num.replace(/^tt-?/i, '')}`] = slug;
    }
    return { numberToSlug, folderToSlug };
  } catch (e) {
    return null;
  }
}

let NUMBER_TO_SLUG = {};
let FOLDER_TO_SLUG = {};
let FROM_SOURCE = false;
const built = buildMappingsFromSource();
if (built && Object.keys(built.numberToSlug).length > 0) {
  NUMBER_TO_SLUG = built.numberToSlug;
  FOLDER_TO_SLUG = built.folderToSlug || {};
  FROM_SOURCE = true;
} else {
  NUMBER_TO_SLUG = {
    '2-1': 'prop-001', '2-2': 'prop-002', '2-3': 'prop-007', '2-4': 'prop-008',
    '2-5': 'prop-009', '2-6': 'prop-010', '2-7': 'prop-021', '2-8': 'prop-022',
    '2-9': 'prop-009-2', '2-10': 'prop-010-2', '2-11': 'prop-022',
    '3-1': 'prop-011', '3-2': 'prop-012', '3-3': 'prop-013', '3-4': 'prop-014',
    '3-5': 'prop-015', '3-6': 'prop-016', '3-7': 'prop-019', '3-8': 'prop-020',
    '3-9': 'prop-025', '3-10': 'prop-023',
    '4-1': 'prop-017', '4-2': 'prop-018', '4-3': 'prop-026',
    '4-4': 'prop-027', '4-5': 'prop-028', '4-6': 'prop-029',
  };
}

const IMG_EXT = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.heic']);

function toSlug(folderName) {
  const key = folderName.trim();
  if (NUMBER_TO_SLUG[key]) return NUMBER_TO_SLUG[key];
  if (FOLDER_TO_SLUG[key]) return FOLDER_TO_SLUG[key];
  return key.replace(/_/g, '-');
}

function isImage(name) {
  const lower = name.toLowerCase();
  return [...IMG_EXT].some(ext => lower.endsWith(ext));
}

async function listFolder(path) {
  const { data: items, error } = await supabase.storage.from(BUCKET).list(path, { limit: 500 });
  if (error) throw error;
  return items || [];
}

async function getPublicUrl(path) {
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data?.publicUrl || '';
}

async function sync() {
  const projectRef = supabaseUrl.replace(/^https:\/\//, '').split('.')[0];
  if (FROM_SOURCE) {
    console.log(`📋 編號對照: 來自 property-data.js（number + Storage 資料夾名 tw00001 等 → slug），共 ${Object.keys(NUMBER_TO_SLUG).length} 筆`);
  } else {
    console.log('📋 編號對照: 使用腳本內建備援表（未找到 property-data.js，可設 JUNYANG666_PATH）');
  }
  console.log(`📂 從 Supabase Storage（${projectRef}）bucket「${BUCKET}」/ ${PREFIX} 讀取...\n`);

  let topItems = await listFolder(PREFIX);
  if (!topItems.length) {
    const rootItems = await listFolder('');
    if (rootItems.length) {
      console.log('⚠️  properties 下無項目。bucket 根目錄有:', rootItems.map(i => i.name).join(', '));
    } else {
      console.log('⚠️  bucket「' + BUCKET + '」不存在或為空，請確認 Storage 已建立該 bucket 且內有 properties 資料夾。');
    }
    await pool.end();
    return;
  }

  // 收集「物件資料夾」路徑：external、internal 底下為「房型代碼」→ 再下一層為「網站編號」(2-1, 3-1, 4-5...)
  const SUBFOLDERS = ['external', 'internal'];
  const listingPaths = [];
  for (const item of topItems) {
    const name = item.name;
    if (!name || name.startsWith('.')) continue;
    if (SUBFOLDERS.includes(name)) {
      const typeItems = await listFolder(`${PREFIX}/${name}`); // 房型：tw, th, fo...
      for (const typeDir of typeItems) {
        if (!typeDir.name || typeDir.name.startsWith('.')) continue;
        const numberItems = await listFolder(`${PREFIX}/${name}/${typeDir.name}`); // 物件編號：2-1, 2-2...
        for (const numDir of numberItems) {
          if (numDir.name && !numDir.name.startsWith('.')) {
            listingPaths.push({
              path: `${PREFIX}/${name}/${typeDir.name}/${numDir.name}`,
              folderName: numDir.name,
            });
          }
        }
      }
    } else {
      listingPaths.push({ path: `${PREFIX}/${name}`, folderName: name });
    }
  }

  const client = await pool.connect();
  let updated = 0;
  let skipped = 0;

  try {
    for (const { path: folderPath, folderName } of listingPaths) {
      const files = await listFolder(folderPath);
      const imageFiles = files.filter(f => f.name && isImage(f.name));
      if (imageFiles.length === 0) {
        console.log(`  ⏭️  ${folderName}: 無圖片，略過`);
        skipped++;
        continue;
      }
      const slug = toSlug(folderName);
      const urls = imageFiles.map(f => getPublicUrl(`${folderPath}/${f.name}`));
      const thumbnail_url = urls[0] || null;

      const { rowCount } = await client.query(
        `UPDATE junyang.listings SET images = $2, thumbnail_url = $3, updated_at = NOW() WHERE slug = $1`,
        [slug, urls, thumbnail_url]
      );

      if (rowCount > 0) {
        console.log(`  ✅ ${folderName} → ${slug}: ${urls.length} 張`);
        updated++;
      } else {
        console.log(`  ⏭️  ${folderName} → ${slug}: Zeabur 無此 slug，略過`);
        skipped++;
      }
    }

    console.log(`\n📊 同步完成: 更新 ${updated} 筆，略過 ${skipped} 筆`);
  } finally {
    client.release();
    await pool.end();
  }
}

sync().catch((e) => {
  console.error('❌ 同步失敗:', e.message);
  process.exit(1);
});
