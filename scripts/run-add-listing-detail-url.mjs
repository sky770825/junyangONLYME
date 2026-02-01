#!/usr/bin/env node
/**
 * 為 junyang.listings 新增 detail_url 欄位
 * 用法: node scripts/run-add-listing-detail-url.mjs（會讀取 .env 的 DATABASE_URL）
 */
import 'dotenv/config';
import pg from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const migrationPath = join(__dirname, '..', 'supabase/migrations/20260201000000_add_listing_detail_url.sql');
const sql = readFileSync(migrationPath, 'utf8');
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ 請在 .env 設定 DATABASE_URL');
  process.exit(1);
}

const client = new pg.Client({ connectionString });

client.connect()
  .then(() => client.query(sql))
  .then(() => {
    console.log('✅ junyang.listings.detail_url 已新增');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌', err.message);
    process.exit(1);
  })
  .finally(() => client.end());
