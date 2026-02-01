#!/usr/bin/env node
/**
 * 核對 Zeabur 上是否已有 junyang.media_assets；
 * 若無則提示執行 setup-junyang-schema。
 * 用法: node scripts/ensure-junyang-media.mjs（會讀取 .env 的 DATABASE_URL）
 */
import 'dotenv/config';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('❌ 請在 .env 設定 DATABASE_URL');
  process.exit(1);
}

const client = new pg.Client({ connectionString });

async function check() {
  await client.connect();
  const {
    rows: [row],
  } = await client.query(
    `SELECT EXISTS (
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'junyang' AND table_name = 'media_assets'
    ) AS exists`
  );
  if (row?.exists) {
    console.log('✅ 核對通過：junyang.media_assets 已存在');
    return 0;
  }
  console.log('⚠️ junyang.media_assets 不存在。');
  console.log('請先執行：');
  console.log('  node scripts/setup-junyang-schema.mjs');
  console.log('（需已設定 .env 的 DATABASE_URL）');
  return 1;
}

check()
  .then((code) => process.exit(code))
  .catch((err) => {
    console.error('❌', err.message);
    process.exit(1);
  })
  .finally(() => client.end());
