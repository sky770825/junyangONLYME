#!/usr/bin/env node
/**
 * 列出 Supabase 媒體：listings 表、media_assets、Storage（listings / junyang666）
 * 若設定了 SUPABASE_SYNC_URL / SUPABASE_SYNC_KEY，則檢查「物件專用」的那個專案。
 */
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_SYNC_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SYNC_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('請設定 SUPABASE_SYNC_URL 與 SUPABASE_SYNC_KEY（或 VITE_SUPABASE_*）');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const projectRef = supabaseUrl.replace(/^https:\/\//, '').split('.')[0];

async function list() {
  console.log(`📂 Supabase 媒體檢查（專案: ${projectRef}）\n`);

  const { data: listings, error: e1 } = await supabase.from('listings').select('slug, thumbnail_url, images');
  console.log('1. public.listings:', e1 ? e1.message : (listings?.length ?? 0) + ' 筆');

  const { data: assets, error: e2 } = await supabase.from('media_assets').select('id, name, url, media_type').eq('media_type', 'image').limit(20);
  console.log('2. media_assets (image, 前20筆):', e2 ? e2.message : (assets?.length ?? 0) + ' 筆');
  if (assets?.length) assets.forEach(a => console.log('   -', a.name, (a.url || '').slice(0, 55) + '...'));

  const { data: buckets, error: eb } = await supabase.storage.listBuckets();
  const bucketNames = buckets?.map(b => b.name) || [];
  console.log('\n3. Storage buckets:', eb ? eb.message : bucketNames.join(', ') || '(無)');

  const { data: filesListings, error: e3 } = await supabase.storage.from('media').list('listings', { limit: 50 });
  console.log('\n4. Storage media/listings/:', e3 ? e3.message : (filesListings?.length ?? 0) + ' 個項目');
  if (filesListings?.length) filesListings.forEach(f => console.log('   -', f.name));

  if (bucketNames.includes('junyang666')) {
    const { data: junyangRoot, error: ej } = await supabase.storage.from('junyang666').list('', { limit: 100 });
    console.log('\n5. Storage bucket junyang666/ (根目錄):', ej ? ej.message : (junyangRoot?.length ?? 0) + ' 個項目');
    if (junyangRoot?.length) junyangRoot.forEach(f => console.log('   -', f.name));
  }
  if (bucketNames.includes('junyang6666')) {
    const { data: root6666, error: e6 } = await supabase.storage.from('junyang6666').list('', { limit: 50 });
    console.log('\n6. Storage bucket junyang6666/ (根目錄):', e6 ? e6.message : (root6666?.length ?? 0) + ' 個項目');
    if (root6666?.length) root6666.forEach(f => console.log('   -', f.name));
    const { data: propList, error: e7 } = await supabase.storage.from('junyang6666').list('properties', { limit: 50 });
    console.log('\n7. Storage junyang6666/properties/:', e7 ? e7.message : (propList?.length ?? 0) + ' 個項目');
    if (propList?.length) propList.forEach(f => console.log('   -', f.name));
  }
  if (!bucketNames.includes('junyang666') && !bucketNames.includes('junyang6666')) {
    const { data: inMedia, error: e4 } = await supabase.storage.from('media').list('junyang666', { limit: 100 });
    console.log('\n5. Storage media/junyang666/:', e4 ? e4.message : (inMedia?.length ?? 0) + ' 個項目');
    if (inMedia?.length) inMedia.forEach(f => console.log('   -', f.name));
  }
}

list().catch(console.error);
