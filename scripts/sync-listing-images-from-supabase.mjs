#!/usr/bin/env node
/**
 * 從「物件專用」Supabase 的 listings 表讀取物件圖片（images、thumbnail_url），
 * 依 slug 同步到 junyang.listings。只影響物件圖片，不改變專案其他 Supabase 連線。
 *
 * 使用方式: node scripts/sync-listing-images-from-supabase.mjs
 *
 * 環境變數（.env）:
 *   DATABASE_URL - Zeabur junyang 資料庫
 *   SUPABASE_SYNC_URL - 物件照片所在的 Supabase 專案 URL（建議用 cnzqtuuegdqwkgvletaa）
 *   SUPABASE_SYNC_KEY - 該專案的 anon / publishable key
 *   若未設上述兩項，則改用 VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY
 */
import 'dotenv/config';
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';

const connectionString = process.env.DATABASE_URL;
const supabaseUrl = process.env.SUPABASE_SYNC_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SYNC_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!connectionString) {
  console.error('❌ 請在 .env 設定 DATABASE_URL');
  process.exit(1);
}
if (!supabaseUrl || !supabaseKey) {
  console.error('❌ 請在 .env 設定 SUPABASE_SYNC_URL 與 SUPABASE_SYNC_KEY（或 VITE_SUPABASE_*）');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const pool = new pg.Pool({ connectionString });

async function sync() {
  const projectRef = supabaseUrl.replace(/^https:\/\//, '').split('.')[0];
  console.log(`📂 從 Supabase（${projectRef}）讀取 listings 圖片...\n`);

  const { data: supabaseListings, error } = await supabase
    .from('listings')
    .select('slug, images, thumbnail_url')
    .not('slug', 'is', null);

  if (error) {
    console.error('❌ Supabase 讀取失敗:', error.message);
    process.exit(1);
  }

  if (!supabaseListings?.length) {
    console.log('⚠️  Supabase listings 無資料，請確認表名為 listings 且已有物件。');
    await pool.end();
    return;
  }

  const client = await pool.connect();
  let updated = 0;
  let skipped = 0;

  try {
    for (const row of supabaseListings) {
      const slug = row.slug?.trim();
      if (!slug) {
        skipped++;
        continue;
      }

      const images = Array.isArray(row.images) ? row.images.filter(Boolean) : [];
      const thumbnail_url = row.thumbnail_url?.trim() || images[0] || null;

      const { rowCount } = await client.query(
        `UPDATE junyang.listings SET images = $2, thumbnail_url = $3, updated_at = NOW() WHERE slug = $1`,
        [slug, images, thumbnail_url]
      );

      if (rowCount > 0) {
        console.log(`  ✅ ${slug}: ${images.length} 張圖片`);
        updated++;
      } else {
        console.log(`  ⏭️  ${slug}: Zeabur 無此 slug，略過`);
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
