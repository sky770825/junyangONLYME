#!/usr/bin/env node
/**
 * 執行 Zeabur Schema
 * 用法: DATABASE_URL="postgresql://..." node scripts/run-zeabur-schema.mjs
 */
import pg from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = join(__dirname, '..');
const MIGRATION_FILE = join(PROJECT_DIR, 'supabase/migrations/zeabur_schema.sql');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('請設定 DATABASE_URL 環境變數');
  console.error('例: DATABASE_URL="postgresql://user:pass@host:port/db" node scripts/run-zeabur-schema.mjs');
  process.exit(1);
}

const sql = readFileSync(MIGRATION_FILE, 'utf8');
const client = new pg.Client({ connectionString });

try {
  await client.connect();
  await client.query(sql);
  console.log('Schema 執行完成。');
} catch (err) {
  console.error('執行失敗:', err.message);
  process.exit(1);
} finally {
  await client.end();
}
