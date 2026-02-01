# 專案架構說明

> 本專案**主資料庫為 Zeabur 上的 PostgreSQL**，所有業務資料（文章、物件、站點設定等）皆存於 Zeabur。

---

## 資料庫與服務角色

| 服務 | 角色 | 說明 |
|------|------|------|
| **Zeabur PostgreSQL** | **主資料庫** | 存放 `junyang` schema：文章、物件、站點設定、區塊內容、諮詢表單、媒體資源等。API 伺服器與所有同步腳本皆透過 `DATABASE_URL` 連線至此。 |
| **Supabase（VITE_SUPABASE_*）** | 前端 Auth + Storage | 前端登入、**媒體檔案上傳**（實際檔案仍存於 Supabase Storage）。媒體**目錄**已改存 junyang.media_assets。 |
| **Supabase（SUPABASE_SYNC_*，可選）** | 物件圖片來源 | 僅用於腳本從另一 Supabase 專案同步物件圖片到 Zeabur，不影響日常 API 連線。 |

---

## 連線與環境變數

- **API 與腳本**：`DATABASE_URL` 必須指向 Zeabur PostgreSQL（例：`postgresql://...@hnd1.clusters.zeabur.com:32579/zeabur`）。
- **前端**：透過 Vite proxy 呼叫本機或部署的 API（`/api`），API 再向 Zeabur 查寫資料。
- **Schema**：業務表皆在 `junyang` 下（如 `junyang.articles`、`junyang.listings`、`junyang.site_settings`）。

詳細設定見：

- [Zeabur 資料庫設定](zeabur-database-setup.md)
- [junyang Schema 設定](junyang-database-setup.md)
- [junyang 整合摘要](junyang-integration-summary.md)
