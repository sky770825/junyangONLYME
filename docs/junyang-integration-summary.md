# junyang 資料庫與前後端整合說明

## 執行方式

### 1. 啟動 API 伺服器

```bash
# 使用 .env 中的 DATABASE_URL
node api/server.mjs
# 或指定埠號
PORT=3001 node api/server.mjs
```

API 執行於 http://localhost:3001

### 2. 啟動前端

```bash
npm run dev
```

前端會透過 Vite proxy 將 `/api` 轉發至 localhost:3001

### 3. 同時啟動（建議）

```bash
npm run dev:all
```

## 資料流程

- **前端** → 透過 `src/lib/api.ts` 呼叫 `/api/*`
- **Vite** → proxy `/api` 到 `http://localhost:3001`
- **API** → 連接 Zeabur PostgreSQL (junyang schema)
- **資料庫** → junyang.articles, junyang.listings, junyang.works, junyang.contact_inquiries 等

## 已串接功能

| 功能 | 讀取 | 寫入 |
|------|------|------|
| 首頁 TrustStrip | ✓ junyang.metrics | — |
| 首頁 ServicesPreview | ✓ junyang.services | — |
| 首頁 WorksCarousel | ✓ junyang.works | — |
| 首頁 ListingsPreview | ✓ junyang.listings | — |
| 首頁 ArticlesPreview | ✓ junyang.articles | — |
| 首頁 SocialProof | ✓ junyang.reviews | — |
| Contact 表單 | — | ✓ junyang.contact_inquiries |
| CTA 表單 | — | ✓ junyang.contact_inquiries |
| 後台 AdminListings | ✓ | ✓ 新增/編輯/刪除 |
| 後台 AdminArticles | ✓ | ✓ 新增/編輯/刪除 |
| 後台 AdminArticleEditor | ✓ | ✓ 儲存 |

## 環境變數

| 變數 | 用途 |
|------|------|
| DATABASE_URL | API 連接 junyang PostgreSQL |
| JUNYANG_API_KEY | API 後台權限驗證 |
| VITE_JUNYANG_API_KEY | 前端呼叫 Admin API 時帶入 |
