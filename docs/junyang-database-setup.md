# junyang 獨立 Schema 設定指南

> 房仲個人品牌網站 - 使用 junyang schema 隔離，與其他專案資料分開

---

## 連線字串

使用 zeabur 資料庫，查詢時指定 junyang schema：

```
postgresql://root:PASSWORD@hnd1.clusters.zeabur.com:32579/zeabur
```

查詢範例：`SELECT * FROM junyang.articles`

---

## 執行方式

```bash
DATABASE_URL="postgresql://root:PASSWORD@host:port/zeabur" node scripts/setup-junyang-schema.mjs
```

腳本會：
1. 連接 zeabur 資料庫
2. 建立 junyang schema
3. 執行完整 schema（含所有資料表與預設資料）

---

## Schema 資料表一覽

| 資料表 | 用途 | 延伸欄位 |
|--------|------|----------|
| **uploads** | 圖片/檔案上傳 | file_name, original_filename, mime_type, file_size, storage_path, url, width, height, upload_source, related_id |
| **media_assets** | 媒體資源 | + storage_path, file_name, mime_type, width, height |
| **articles** | 文章 | + cover_image_id, is_featured, author_name |
| **works** | 影音作品 | + thumbnail_id, video_id, is_featured |
| **listings** | 精選物件 | + image_ids, thumbnail_id, is_featured, view_count |
| **contact_inquiries** | 諮詢表單 | + source_page, ip_address, user_agent, read_at, replied_at, admin_notes, inquiry_status |
| **reviews** | 客戶好評 | name, type, rating, content, avatar_url, is_featured, display_date |
| **services** | 專業服務 | slug, title, description, icon, image_url, features (JSONB) |
| **faqs** | 常見問題 | question, answer, category |
| **metrics** | TrustStrip 數據 | label, value, suffix, icon |
| users, profiles, user_roles, site_settings, site_sections | 基礎 | — |
| booking_rules, booking_exceptions, bookings | 預約 | — |

---

## 預設資料

- **site_settings**：聯絡電話、Email、LINE、服務區域
- **metrics**：成交案件 168+、委託物件 320+、影片曝光 850萬+、客戶滿意度 98%
