#!/usr/bin/env node
/**
 * 在 zeabur 資料庫內建立 junyang schema
 * 用法: DATABASE_URL="postgresql://root:pass@host:port/zeabur" node scripts/setup-junyang-schema.mjs
 */
import pg from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SCHEMA_FILE = join(__dirname, '..', 'supabase/migrations/junyang_schema.sql');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('請設定 DATABASE_URL 環境變數');
  process.exit(1);
}

const sql = readFileSync(SCHEMA_FILE, 'utf8');
const client = new pg.Client({ connectionString });

try {
  await client.connect();
  await client.query(sql);
  console.log('junyang schema 執行完成。');
} catch (err) {
  console.error('執行失敗:', err.message);
  process.exit(1);
} finally {
  await client.end();
}
