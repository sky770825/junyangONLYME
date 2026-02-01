# 媒體庫遷移至 junyang（Zeabur）執行步驟

媒體庫「目錄」已改存 **junyang.media_assets**（Zeabur），檔案仍可放在 Supabase Storage。以下為建議執行順序。

**核對結果**：已執行 `ensure-junyang-media.mjs`，Zeabur 上 **junyang.media_assets 已存在**，無需再建表。

---

## 一、核對與確保表存在

1. **核對 Zeabur 是否已有 junyang.media_assets**

   ```bash
   node scripts/ensure-junyang-media.mjs
   ```

   - 若顯示「核對通過：junyang.media_assets 已存在」→ 可跳過步驟 2。
   - 若顯示「junyang.media_assets 不存在」→ 執行步驟 2。

2. **若表不存在：建立 junyang schema 與 media_assets**

   ```bash
   node scripts/setup-junyang-schema.mjs
   ```

   （需在專案根目錄，且 `.env` 已設定 `DATABASE_URL` 指向 Zeabur。）

3. **再次核對**

   ```bash
   node scripts/ensure-junyang-media.mjs
   ```

---

## 二、可選：既有 Supabase 媒體資料遷到 junyang

若 Supabase **public.media_assets** 裡已有舊資料，要一併在後台顯示，可執行遷移腳本：

1. 在 Supabase Dashboard → **Project Settings** → **Database** 取得 **Connection string (URI)**。
2. 在專案 `.env` 新增（或覆寫）：

   ```env
   SUPABASE_DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
   ```

3. 執行遷移（會依 `url` 略過已存在的列，可重複執行）：

   ```bash
   node scripts/migrate-media-supabase-to-junyang.mjs
   ```

---

## 三、日常使用

- **後台媒體庫**：列表／新增／刪除／啟停用皆來自 **junyang.media_assets**（經 API）。
- **上傳檔案**：仍上傳到 **Supabase Storage** `media` bucket，上傳成功後 API 會把該檔的 `url` 寫入 junyang.media_assets。
- 無需再改 Supabase 的 `public.media_assets`。

---

## 腳本一覽

| 腳本 | 用途 |
|------|------|
| `scripts/ensure-junyang-media.mjs` | 核對 junyang.media_assets 是否存在 |
| `scripts/setup-junyang-schema.mjs` | 建立完整 junyang schema（含 media_assets） |
| `scripts/migrate-media-supabase-to-junyang.mjs` | 可選：將 Supabase media_assets 複製到 junyang |
