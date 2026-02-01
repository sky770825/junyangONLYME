#!/usr/bin/env node
/**
 * 在 Supabase 資料庫內建立 junyangonlyme schema
 * 用法: DATABASE_URL="postgresql://..." node scripts/setup-junyangonlyme-schema.mjs
 */
import 'dotenv/config';
import pg from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SCHEMA_FILE = join(__dirname, '..', 'supabase/migrations/20260201100000_junyangonlyme_schema.sql');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('❌ 請在 .env 設定 DATABASE_URL');
  process.exit(1);
}

const sql = readFileSync(SCHEMA_FILE, 'utf8');
const client = new pg.Client({ connectionString });

try {
  await client.connect();
  await client.query(sql);
  console.log('✅ junyangonlyme schema 執行完成。');
} catch (err) {
  console.error('❌ 執行失敗:', err.message);
  process.exit(1);
} finally {
  await client.end();
}
