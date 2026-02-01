#!/usr/bin/env node
/**
 * 將 Supabase public.media_assets 的資料複製到 junyang.media_assets。
 * 需設定：
 *   DATABASE_URL          - Zeabur PostgreSQL（寫入目標）
 *   SUPABASE_DATABASE_URL - Supabase PostgreSQL 連線字串（讀取來源，在 Supabase Dashboard → Project Settings → Database → Connection string）
 * 用法: node scripts/migrate-media-supabase-to-junyang.mjs
 */
import 'dotenv/config';
import pg from 'pg';

const zeaburUrl = process.env.DATABASE_URL;
const supabaseUrl = process.env.SUPABASE_DATABASE_URL;

if (!zeaburUrl) {
  console.error('❌ 請在 .env 設定 DATABASE_URL（Zeabur）');
  process.exit(1);
}
if (!supabaseUrl) {
  console.error('❌ 請在 .env 設定 SUPABASE_DATABASE_URL（Supabase 專案 → Project Settings → Database → Connection string）');
  process.exit(1);
}

const supabaseClient = new pg.Client({ connectionString: supabaseUrl });
const zeaburClient = new pg.Client({ connectionString: zeaburUrl });

async function migrate() {
  await supabaseClient.connect();
  await zeaburClient.connect();

  const { rows: sourceRows } = await supabaseClient.query(
    'SELECT id, name, description, media_type, source, url, thumbnail_url, file_size, platform, alt_text, aspect_ratio, sort_order, is_active, tags, created_at, updated_at FROM public.media_assets ORDER BY created_at'
  );

  if (sourceRows.length === 0) {
    console.log('Supabase public.media_assets 無資料，無需遷移。');
    return;
  }

  console.log(`讀取到 ${sourceRows.length} 筆媒體，開始寫入 junyang.media_assets ...`);

  let inserted = 0;
  let skipped = 0;

  for (const row of sourceRows) {
    const mediaType = row.media_type === 'image' || row.media_type === 'video' || row.media_type === 'document'
      ? row.media_type
      : 'image';
    const source = row.source === 'upload' || row.source === 'external' ? row.source : 'external';

    try {
      const res = await zeaburClient.query(
        `INSERT INTO junyang.media_assets (
          name, description, media_type, source, url, thumbnail_url,
          storage_path, file_name, mime_type, file_size, width, height,
          platform, alt_text, aspect_ratio, sort_order, is_active, tags
        )
        SELECT $1, $2, $3::junyang.media_type, $4::junyang.media_source, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18
        WHERE NOT EXISTS (SELECT 1 FROM junyang.media_assets WHERE url = $5)`,
        [
          row.name ?? '',
          row.description ?? null,
          mediaType,
          source,
          row.url ?? '',
          row.thumbnail_url ?? null,
          null,
          null,
          null,
          row.file_size ?? null,
          null,
          null,
          row.platform ?? null,
          row.alt_text ?? null,
          row.aspect_ratio ?? null,
          row.sort_order ?? 0,
          row.is_active !== false,
          row.tags ?? null,
        ]
      );
      if (res.rowCount > 0) inserted += 1;
      else skipped += 1;
    } catch (err) {
      console.error('寫入失敗:', row.name, err.message);
    }
  }

  console.log(`完成：寫入 ${inserted} 筆，略過重複 ${skipped} 筆。`);
}

migrate()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌', err.message);
    process.exit(1);
  })
  .finally(async () => {
    await supabaseClient.end();
    await zeaburClient.end();
  });
