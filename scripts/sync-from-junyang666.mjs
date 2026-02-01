#!/usr/bin/env node
/**
 * 從 junyang666-main（房屋網站）的 property-data.js 讀取物件資料，
 * 同步到個人形象網站的 junyangONLYME 資料庫。
 *
 * 使用方式:
 *   1. 將 junyang666-main 專案加入同一個工作區（與個人形象網站並列）
 *   2. 在「個人形象網站」目錄下執行: node scripts/sync-from-junyang666.mjs
 *
 * 環境變數:
 *   DATABASE_URL - junyang 資料庫連線字串（.env 內）
 *   JUNYANG666_PATH - 可選，junyang666-main 專案路徑，預設為 ../junyang666-main
 *   FLYJUNG_IMAGE_BASE - 可選，圖片基礎 URL，預設為 https://flyjung168.pages.dev
 */
import 'dotenv/config';
import pg from 'pg';
import fs from 'fs';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const connectionString = process.env.DATABASE_URL;
const junyang666Path = process.env.JUNYANG666_PATH || path.join(__dirname, '..', '..', 'junyang666-main');
const imageBase = process.env.FLYJUNG_IMAGE_BASE || 'https://flyjung168.pages.dev';
/** 外部詳情頁基礎 URL，用於自動產生 detail_url（精選物件點擊開新分頁） */
const detailBase = (process.env.FLYJUNG_DETAIL_BASE || imageBase).replace(/\/$/, '');
/** 房型 → 物件編號前綴（flyjung168 編號格式：TW00001、TH00001…） */
const TYPE_PREFIX = { '套房': 'SU', '2房': 'TW', '3房': 'TH', '4房': 'FO', '店面': 'ST' };
const DEFAULT_PREFIX = 'TW';

if (!connectionString) {
  console.error('❌ 請在 .env 設定 DATABASE_URL');
  process.exit(1);
}

const propertyDataPath = path.join(junyang666Path, 'property-data.js');
const listingNumberMapPath = path.join(__dirname, 'flyjung-listing-number-map.json');
const pool = new pg.Pool({ connectionString });

/** 從 flyjung-listing-number-map.json 讀取「標題 → flyjung168 物件編號」對照（若檔案存在） */
function loadTitleToListingNumberMap() {
  try {
    if (!fs.existsSync(listingNumberMapPath)) return new Map();
    const raw = fs.readFileSync(listingNumberMapPath, 'utf8');
    const obj = JSON.parse(raw);
    const map = new Map();
    for (const [key, value] of Object.entries(obj)) {
      if (key.startsWith('_')) continue;
      if (value && typeof value === 'string') map.set(key.trim(), value.trim());
    }
    return map;
  } catch {
    return new Map();
  }
}

/** 從 "896萬"、"1,298萬" 解析出數字 */
function parsePrice(str) {
  if (str == null) return null;
  const s = String(str).replace(/,/g, '').replace(/萬/g, '').trim();
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

/** 從 "40.08坪" 解析出數字 */
function parsePing(str) {
  if (str == null) return null;
  const s = String(str).replace(/坪/g, '').replace(/,/g, '').trim();
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

/** 從地址推斷行政區（楊梅區 / 龍潭區 等） */
function parseArea(address) {
  if (!address) return null;
  const a = String(address);
  if (a.includes('楊梅區')) return '楊梅區';
  if (a.includes('龍潭區')) return '龍潭區';
  if (a.includes('桃園市')) return '桃園市';
  return null;
}

/** 是否有車位 */
function hasParking(prop) {
  const p = (prop.parking || prop.parking_space || '').toString();
  if (/無|沒有|0/.test(p)) return false;
  if (p) return true;
  return !!(prop.parking_area && parseFloat(prop.parking_area) > 0);
}

/** 將相對圖片路徑轉成絕對 URL */
function toImageUrl(relative) {
  if (!relative) return '';
  const s = relative.trim();
  if (/^https?:\/\//i.test(s)) return s;
  const base = imageBase.replace(/\/$/, '');
  return s.startsWith('/') ? `${base}${s}` : `${base}/${s}`;
}

/**
 * 為每筆 property 決定 flyjung168 物件編號（TW00001…）。
 * 優先順序：1) flyjung-listing-number-map.json 依「標題」對照  2) property-data 的 listing_number  3) 依房型+順序推導。
 */
function buildListingNumberMap(properties) {
  const titleToNumber = loadTitleToListingNumberMap();
  const map = new Map();
  const typeCount = {};
  for (const prop of properties) {
    const title = (prop.title || '').toString().trim();
    let code = titleToNumber.get(title) || (prop.listing_number || prop.display_number || '').toString().trim();
    if (code) {
      map.set(prop.id, code);
      continue;
    }
    const type = (prop.type || '2房').toString();
    const prefix = TYPE_PREFIX[type] || DEFAULT_PREFIX;
    typeCount[type] = (typeCount[type] || 0) + 1;
    const num = String(typeCount[type]).padStart(5, '0');
    map.set(prop.id, prefix + num);
  }
  return map;
}

/**
 * 產生 flyjung168「詳細資訊」獨立網頁網址，使用物件編號（TW00001）。
 */
function toDetailUrl(listingNumber) {
  return `${detailBase}/property-detail.html?number=${encodeURIComponent(listingNumber)}`;
}

/** 將 junyang666 單筆物件轉成 junyang.listings 欄位（用 id 當 slug） */
function toListing(prop, index, listingNumber) {
  const rawSlug = (prop.id || prop.number || `prop-${index + 1}`).toString();
  const slug = rawSlug.replace(/_/g, '-');
  const price = parsePrice(prop.price);
  const size = parsePing(prop.total_area) || parsePing(prop.main_area);
  const images = Array.isArray(prop.images) ? prop.images.map(toImageUrl).filter(Boolean) : [];
  const thumbnail_url = images[0] || null;
  const area = parseArea(prop.address) || prop.area || '';
  const description = prop.description || (Array.isArray(prop.features) ? prop.features.join('；') : null);
  const highlight = (Array.isArray(prop.features) && prop.features[0]) || prop.statusText || '';

  return {
    slug,
    title: prop.title || '未命名物件',
    description: description || null,
    price,
    size,
    layout: prop.layout || null,
    area,
    property_type: prop.building_type || null,
    has_parking: hasParking(prop),
    highlight: highlight || null,
    address: prop.address || null,
    images,
    thumbnail_url,
    detail_url: toDetailUrl(listingNumber),
    is_active: prop.status !== 'sold',
    sort_order: index,
  };
}

async function sync() {
  let data;
  try {
    data = require(propertyDataPath);
  } catch (e) {
    console.error('❌ 無法讀取房屋網站資料:', propertyDataPath);
    console.error('   請確認已將 junyang666-main 加入工作區，且路徑正確。');
    console.error('   可設定環境變數 JUNYANG666_PATH 指定專案路徑。');
    console.error(e.message);
    process.exit(1);
  }

  const properties = data?.properties || data?.listings || [];
  if (!properties.length) {
    console.error('❌ 未找到物件資料（properties 為空）');
    process.exit(1);
  }

  const listingNumberMap = buildListingNumberMap(properties);
  console.log(`📂 已讀取 ${properties.length} 筆物件（來源: ${propertyDataPath}）`);
  console.log(`🖼️  圖片基礎 URL: ${imageBase}`);
  console.log(`🔗 詳情頁使用「物件編號」: ?number=TW00001 格式\n`);

  const client = await pool.connect();
  let inserted = 0;
  let updated = 0;

  try {
    for (let i = 0; i < properties.length; i++) {
      const prop = properties[i];
      const listingNumber = listingNumberMap.get(prop.id) || `TW${String(i + 1).padStart(5, '0')}`;
      const row = toListing(prop, i, listingNumber);

      const existing = await client.query(
        'SELECT id FROM junyang.listings WHERE slug = $1',
        [row.slug]
      );

      if (existing.rows.length > 0) {
        if (basicOnly) {
          await client.query(
            `UPDATE junyang.listings SET
              title = $2, description = $3, price = $4, size = $5, layout = $6,
              area = $7, property_type = $8, has_parking = $9, highlight = $10,
              address = $11, detail_url = $12, is_active = $13, sort_order = $14, updated_at = NOW()
            WHERE slug = $1`,
            [
              row.slug, row.title, row.description, row.price, row.size, row.layout,
              row.area, row.property_type, row.has_parking, row.highlight, row.address,
              row.detail_url, row.is_active, row.sort_order,
            ]
          );
          console.log(`  🔄 更新(僅基本資料): ${row.title} (${row.slug})`);
        } else {
          await client.query(
            `UPDATE junyang.listings SET
              title = $2, description = $3, price = $4, size = $5, layout = $6,
              area = $7, property_type = $8, has_parking = $9, highlight = $10,
              address = $11, images = $12, thumbnail_url = $13, detail_url = $14,
              is_active = $15, sort_order = $16, updated_at = NOW()
            WHERE slug = $1`,
            [
              row.slug, row.title, row.description, row.price, row.size, row.layout,
              row.area, row.property_type, row.has_parking, row.highlight, row.address,
              row.images, row.thumbnail_url, row.detail_url, row.is_active, row.sort_order,
            ]
          );
          console.log(`  🔄 更新: ${row.title} (${row.slug}) → ${row.detail_url}`);
        }
        updated++;
      } else {
        await client.query(
          `INSERT INTO junyang.listings (slug, title, description, price, size, layout, area, property_type, has_parking, highlight, address, images, thumbnail_url, detail_url, is_active, sort_order)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
          [
            row.slug, row.title, row.description, row.price, row.size, row.layout,
            row.area, row.property_type, row.has_parking, row.highlight, row.address,
            row.images, row.thumbnail_url, row.detail_url, row.is_active, row.sort_order,
          ]
        );
        console.log(`  ✅ 新增: ${row.title} (${row.slug}) → ${row.detail_url}`);
        inserted++;
      }
    }

    console.log(`\n📊 同步完成: 新增 ${inserted} 筆、更新 ${updated} 筆`);
  } finally {
    client.release();
    await pool.end();
  }
}

const cleanFirst = process.argv.includes('--clean');
/** 僅同步基本資料（標題、價格、格局等），不覆寫後台上傳的 images / thumbnail_url */
const basicOnly = process.argv.includes('--basic-only');

async function run() {
  if (cleanFirst) {
    const client = await pool.connect();
    try {
      const { rowCount } = await client.query('DELETE FROM junyang.listings');
      console.log(`🗑️  已清除 ${rowCount} 筆舊物件（--clean）\n`);
    } finally {
      client.release();
    }
  }
  if (basicOnly) {
    console.log('📌 模式：僅同步基本資料（不覆寫照片，後台可自行上傳）\n');
  }
  await sync();
}

run().catch((e) => {
  console.error('❌ 同步失敗:', e.message);
  process.exit(1);
});
