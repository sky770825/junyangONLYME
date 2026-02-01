#!/usr/bin/env node
/**
 * junyang API Server - 連接 Zeabur PostgreSQL
 * 執行: DATABASE_URL="postgresql://..." node api/server.mjs
 * 或使用 .env 中的 DATABASE_URL
 */
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pg from 'pg';

const app = express();
const port = process.env.PORT || 3001;
const connectionString = process.env.DATABASE_URL;
const API_KEY = process.env.JUNYANG_API_KEY;

if (!connectionString) {
  console.error('請設定 DATABASE_URL 環境變數');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString });

app.use(cors());
app.use(express.json());

const q = (sql, params = []) => pool.query(sql, params);

// Auth helper (簡易 API key)
const requireAdmin = (req, res, next) => {
  const key = req.headers['x-api-key'];
  if (API_KEY && key !== API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// ========== 公開讀取 API ==========

app.get('/api/metrics', async (_, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.metrics WHERE is_active ORDER BY sort_order');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/services', async (_, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.services WHERE is_active ORDER BY sort_order');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/works', async (_, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.works WHERE is_active ORDER BY sort_order, created_at DESC');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/works/:slug', async (req, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.works WHERE slug = $1', [req.params.slug]);
    res.json(rows[0] || null);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/listings', async (_, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.listings WHERE is_active ORDER BY sort_order, created_at DESC');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/listings/:slug', async (req, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.listings WHERE slug = $1', [req.params.slug]);
    res.json(rows[0] || null);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 圖片代理：由後端代為抓取 Supabase/外部圖片，避免 CORS、referrer 導致無法顯示
app.get('/api/proxy-image', async (req, res) => {
  const rawUrl = req.query.url;
  if (!rawUrl || typeof rawUrl !== 'string') {
    res.status(400).json({ error: 'Missing url' });
    return;
  }
  let decoded;
  try {
    decoded = decodeURIComponent(rawUrl);
  } catch {
    res.status(400).json({ error: 'Invalid url' });
    return;
  }
  if (!decoded.startsWith('https://')) {
    res.status(403).json({ error: 'Only https allowed' });
    return;
  }
  let host;
  try {
    host = new URL(decoded).host;
  } catch {
    res.status(400).json({ error: 'Invalid url' });
    return;
  }
  // 只允許 Supabase Storage 網域，避免被濫用
  if (!host.endsWith('.supabase.co')) {
    res.status(403).json({ error: 'Only Supabase storage URLs allowed' });
    return;
  }
  try {
    const resp = await fetch(decoded, {
      headers: { Accept: 'image/*' },
      redirect: 'follow',
    });
    if (!resp.ok) {
      res.status(resp.status === 404 ? 404 : 502).end();
      return;
    }
    const contentType = resp.headers.get('content-type') || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    const buf = await resp.arrayBuffer();
    res.send(Buffer.from(buf));
  } catch (e) {
    res.status(502).json({ error: e.message || 'Proxy failed' });
  }
});

app.get('/api/articles', async (_, res) => {
  try {
    const { rows } = await q(`
      SELECT * FROM junyang.articles 
      WHERE status = 'published' AND (published_at IS NULL OR published_at <= now())
      ORDER BY published_at DESC NULLS LAST, created_at DESC
    `);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/articles/:slug', async (req, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.articles WHERE slug = $1', [req.params.slug]);
    res.json(rows[0] || null);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/reviews', async (_, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.reviews ORDER BY sort_order, created_at DESC');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/site-settings', async (_, res) => {
  try {
    const { rows } = await q('SELECT key, value FROM junyang.site_settings');
    const obj = {};
    rows.forEach((r) => { obj[r.key] = r.value; });
    res.json(obj);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ========== Admin 站點設定（直接影響前端顯示）==========
app.get('/api/admin/site-settings', requireAdmin, async (_, res) => {
  try {
    const { rows } = await q('SELECT key, value FROM junyang.site_settings');
    const obj = {};
    rows.forEach((r) => { obj[r.key] = r.value; });
    res.json(obj);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/admin/site-settings', requireAdmin, async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const entries = body.settings ? Object.entries(body.settings) : Object.entries(body);
    for (const [key, value] of entries) {
      if (key == null || key === '') continue;
      await q(
        `INSERT INTO junyang.site_settings (key, value) VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
        [key, value != null ? String(value) : '']
      );
    }
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ========== 諮詢表單 POST ==========

app.post('/api/contact-inquiries', async (req, res) => {
  try {
    const { name, phone, email, service_type, message } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ error: '姓名與電話為必填' });
    }
    await q(`
      INSERT INTO junyang.contact_inquiries (name, phone, email, service_type, message)
      VALUES ($1, $2, $3, $4, $5)
    `, [name, phone, email || null, service_type || null, message || null]);
    res.status(201).json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ========== Admin API (需 API Key) ==========

app.get('/api/admin/listings', requireAdmin, async (_, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.listings ORDER BY sort_order, created_at DESC');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/admin/listings', requireAdmin, async (req, res) => {
  try {
    const b = req.body;
    const { rows } = await q(`
      INSERT INTO junyang.listings (title, slug, description, price, size, layout, area, property_type, has_parking, highlight, address, images, thumbnail_url, detail_url, is_active, sort_order)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *
    `, [
      b.title, b.slug, b.description || null, b.price || null, b.size || null,
      b.layout || null, b.area || null, b.property_type || null, b.has_parking ?? true,
      b.highlight || null, b.address || null,
      b.images ? (Array.isArray(b.images) ? b.images : []) : [],
      b.thumbnail_url || null, b.detail_url || null, b.is_active ?? true, b.sort_order ?? 0
    ]);
    res.status(201).json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/admin/listings/:id', requireAdmin, async (req, res) => {
  try {
    const b = req.body;
    await q(`
      UPDATE junyang.listings SET
        title = COALESCE($2, title), slug = COALESCE($3, slug), description = COALESCE($4, description),
        price = COALESCE($5, price), size = COALESCE($6, size), layout = COALESCE($7, layout),
        area = COALESCE($8, area), property_type = COALESCE($9, property_type),
        has_parking = COALESCE($10, has_parking), highlight = COALESCE($11, highlight),
        address = COALESCE($12, address), images = COALESCE($13, images),
        thumbnail_url = COALESCE($14, thumbnail_url), detail_url = COALESCE($15, detail_url),
        is_active = COALESCE($16, is_active), sort_order = COALESCE($17, sort_order)
      WHERE id = $1
    `, [req.params.id, b.title, b.slug, b.description, b.price, b.size, b.layout, b.area, b.property_type, b.has_parking, b.highlight, b.address, b.images, b.thumbnail_url, b.detail_url, b.is_active, b.sort_order]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/admin/listings/:id', requireAdmin, async (req, res) => {
  try {
    await q('DELETE FROM junyang.listings WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/admin/articles', requireAdmin, async (_, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.articles ORDER BY created_at DESC');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/admin/articles/:id', requireAdmin, async (req, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.articles WHERE id = $1', [req.params.id]);
    res.json(rows[0] || null);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/admin/articles', requireAdmin, async (req, res) => {
  try {
    const b = req.body;
    const { rows } = await q(`
      INSERT INTO junyang.articles (title, slug, excerpt, content, cover_image_url, category, tags, status, scheduled_at, published_at, read_time, author_name)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `, [b.title, b.slug, b.excerpt || null, b.content || null, b.cover_image_url || null, b.category || null, b.tags || [], b.status || 'draft', b.scheduled_at || null, b.published_at || null, b.read_time || null, b.author_name || null]);
    res.status(201).json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/admin/articles/:id', requireAdmin, async (req, res) => {
  try {
    const b = req.body;
    await q(`
      UPDATE junyang.articles SET
        title = COALESCE($2, title), slug = COALESCE($3, slug), excerpt = COALESCE($4, excerpt),
        content = COALESCE($5, content), cover_image_url = COALESCE($6, cover_image_url),
        category = COALESCE($7, category), tags = COALESCE($8, tags), status = COALESCE($9, status),
        scheduled_at = $10, published_at = $11, read_time = COALESCE($12, read_time), author_name = COALESCE($13, author_name)
      WHERE id = $1
    `, [req.params.id, b.title, b.slug, b.excerpt, b.content, b.cover_image_url, b.category, b.tags, b.status, b.scheduled_at, b.published_at, b.read_time, b.author_name]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/admin/articles/:id', requireAdmin, async (req, res) => {
  try {
    await q('DELETE FROM junyang.articles WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/admin/works', requireAdmin, async (_, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.works ORDER BY sort_order, created_at DESC');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/admin/works', requireAdmin, async (req, res) => {
  try {
    const b = req.body;
    const { rows } = await q(`
      INSERT INTO junyang.works (title, slug, description, thumbnail_url, video_url, platform, category, views, sort_order, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `, [b.title, b.slug, b.description || null, b.thumbnail_url || null, b.video_url || null, b.platform || null, b.category || null, b.views || null, b.sort_order ?? 0, b.is_active ?? true]);
    res.status(201).json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/admin/works/:id', requireAdmin, async (req, res) => {
  try {
    const b = req.body;
    await q(`
      UPDATE junyang.works SET
        title = COALESCE($2, title), slug = COALESCE($3, slug), description = COALESCE($4, description),
        thumbnail_url = COALESCE($5, thumbnail_url), video_url = COALESCE($6, video_url),
        platform = COALESCE($7, platform), category = COALESCE($8, category), views = COALESCE($9, views),
        sort_order = COALESCE($10, sort_order), is_active = COALESCE($11, is_active)
      WHERE id = $1
    `, [req.params.id, b.title, b.slug, b.description, b.thumbnail_url, b.video_url, b.platform, b.category, b.views, b.sort_order, b.is_active]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/admin/works/:id', requireAdmin, async (req, res) => {
  try {
    await q('DELETE FROM junyang.works WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/admin/contact-inquiries', requireAdmin, async (_, res) => {
  try {
    const { rows } = await q('SELECT * FROM junyang.contact_inquiries ORDER BY created_at DESC');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ========== Admin 媒體庫（junyang.media_assets）==========
app.get('/api/admin/media', requireAdmin, async (_, res) => {
  try {
    const { rows } = await q(
      'SELECT * FROM junyang.media_assets ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/admin/media', requireAdmin, async (req, res) => {
  try {
    const body = req.body;
    const { rows } = await q(
      `INSERT INTO junyang.media_assets (
        name, description, media_type, source, url, thumbnail_url,
        storage_path, file_name, mime_type, file_size, width, height,
        platform, alt_text, aspect_ratio, sort_order, is_active, tags
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
      RETURNING *`,
      [
        body.name ?? '',
        body.description ?? null,
        body.media_type ?? 'image',
        body.source ?? 'external',
        body.url ?? '',
        body.thumbnail_url ?? null,
        body.storage_path ?? null,
        body.file_name ?? null,
        body.mime_type ?? null,
        body.file_size ?? null,
        body.width ?? null,
        body.height ?? null,
        body.platform ?? null,
        body.alt_text ?? null,
        body.aspect_ratio ?? null,
        body.sort_order ?? 0,
        body.is_active !== false,
        body.tags ? JSON.stringify(body.tags) : null,
      ]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/admin/media/:id', requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const body = req.body;
    const { rows } = await q(
      `UPDATE junyang.media_assets SET
        name = COALESCE($2, name),
        description = COALESCE($3, description),
        media_type = COALESCE($4, media_type),
        source = COALESCE($5, source),
        url = COALESCE($6, url),
        thumbnail_url = COALESCE($7, thumbnail_url),
        storage_path = COALESCE($8, storage_path),
        file_name = COALESCE($9, file_name),
        mime_type = COALESCE($10, mime_type),
        file_size = COALESCE($11, file_size),
        width = COALESCE($12, width),
        height = COALESCE($13, height),
        platform = COALESCE($14, platform),
        alt_text = COALESCE($15, alt_text),
        aspect_ratio = COALESCE($16, aspect_ratio),
        sort_order = COALESCE($17, sort_order),
        is_active = COALESCE($18, is_active),
        tags = COALESCE($19, tags),
        updated_at = now()
      WHERE id = $1
      RETURNING *`,
      [
        id,
        body.name,
        body.description,
        body.media_type,
        body.source,
        body.url,
        body.thumbnail_url,
        body.storage_path,
        body.file_name,
        body.mime_type,
        body.file_size,
        body.width,
        body.height,
        body.platform,
        body.alt_text,
        body.aspect_ratio,
        body.sort_order,
        body.is_active,
        body.tags ? JSON.stringify(body.tags) : undefined,
      ]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/admin/media/:id', requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const { rowCount } = await q('DELETE FROM junyang.media_assets WHERE id = $1', [id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(port, () => {
  console.log(`junyang API 執行於 http://localhost:${port}`);
});
