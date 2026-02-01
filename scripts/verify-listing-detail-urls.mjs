#!/usr/bin/env node
/**
 * 驗證精選物件的 detail_url：從 DB 與 API 讀取並列出（名稱、slug、detail_url），
 * 方便核對與 flyjung168 的「詳細資訊」獨立頁是否一致。
 *
 * 使用方式: node scripts/verify-listing-detail-urls.mjs
 * 環境變數: DATABASE_URL（.env）
 */
import 'dotenv/config';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('❌ 請在 .env 設定 DATABASE_URL');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString });

async function main() {
  const client = await pool.connect();
  try {
    const { rows } = await client.query(
      `SELECT slug, title, detail_url FROM junyang.listings WHERE is_active ORDER BY sort_order NULLS LAST, created_at DESC`
    );
    console.log('📋 精選物件 detail_url 對照（名稱 → 獨立頁網址）\n');
    if (rows.length === 0) {
      console.log('  （無資料）');
      await pool.end();
      return;
    }
    for (const r of rows) {
      const url = (r.detail_url || '').trim() || '(未設定)';
      console.log(`  ${r.title}`);
      console.log(`    slug: ${r.slug}`);
      console.log(`    detail_url: ${url}\n`);
    }
    console.log(`共 ${rows.length} 筆。請核對：點卡片應開新分頁到上列 detail_url，且 flyjung168 該頁標題與本列名稱一致。`);
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((e) => {
  console.error('❌', e.message);
  process.exit(1);
});
