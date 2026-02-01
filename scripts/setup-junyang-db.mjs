#!/usr/bin/env node
/**
 * 建立 junyang 獨立資料庫並執行 Schema
 * 用法: DATABASE_URL="postgresql://root:pass@host:port/zeabur" node scripts/setup-junyang-db.mjs
 */
import pg from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = join(__dirname, '..');
const CREATE_DB_FILE = join(PROJECT_DIR, 'supabase/migrations/junyang_create_db.sql');
const SCHEMA_FILE = join(PROJECT_DIR, 'supabase/migrations/junyang_schema.sql');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('請設定 DATABASE_URL 環境變數');
  process.exit(1);
}

// 解析連線字串，取得 postgres 與 junyang 的 URL
const url = new URL(connectionString);
const baseUrl = `${url.protocol}//${url.username}:${url.password}@${url.hostname}:${url.port}`;
const postgresUrl = `${baseUrl}/postgres`;
const junyangUrl = `${baseUrl}/junyang`;

async function run() {
  // Step 1: 連接 postgres，建立 junyang 資料庫
  console.log('Step 1: 建立 junyang 資料庫...');
  const adminClient = new pg.Client({ connectionString: postgresUrl });
  try {
    await adminClient.connect();
    await adminClient.query('CREATE DATABASE junyang');
    console.log('  ✓ junyang 資料庫已建立');
  } catch (err) {
    if (err.code === '42P04') {
      console.log('  ✓ junyang 資料庫已存在，跳過建立');
    } else {
      throw err;
    }
  } finally {
    await adminClient.end();
  }

  // Step 2: 連接 junyang，執行 schema
  console.log('Step 2: 執行 junyang schema...');
  const schemaSql = readFileSync(SCHEMA_FILE, 'utf8');
  const junyangClient = new pg.Client({ connectionString: junyangUrl });
  try {
    await junyangClient.connect();
    await junyangClient.query(schemaSql);
    console.log('  ✓ Schema 執行完成');
  } finally {
    await junyangClient.end();
  }

  console.log('');
  console.log('junyang 獨立資料庫設定完成。');
  console.log('連線字串:', junyangUrl.replace(url.password, '****'));
}

run().catch((err) => {
  console.error('執行失敗:', err.message);
  process.exit(1);
});
