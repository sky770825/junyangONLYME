# Zeabur 資料庫 Schema 設定指南

> 專案：jun yang（房仲個人品牌網站）

---

## 一、在 Zeabur 建立 PostgreSQL

1. 登入 [Zeabur](https://zeabur.com)
2. 進入您的專案：  
   [專案連結](https://zeabur.com/projects/67e77dc771bdf75804437d3b/services/67e77dfbf4d95a5bf2de6ec9?envID=67e77dc788fec6a3e3440766)
3. **Dashboard** → **New Service** → 搜尋 **PostgreSQL** → **Deploy**
4. 部署完成後，在服務的 **Instruction** 分頁取得連線資訊

---

## 二、取得連線資訊

在 Zeabur 的 PostgreSQL 服務中可取得：

| 變數 | 說明 |
|------|------|
| `POSTGRES_HOST` | 主機（對外或內部） |
| `POSTGRES_PORT` | 埠號（預設 5432） |
| `POSTGRES_DATABASE` | 資料庫名稱（預設 postgres） |
| `POSTGRES_USERNAME` | 使用者名稱 |
| `POSTGRES_PASSWORD` | 密碼 |
| `POSTGRES_CONNECTION_STRING` | 完整連線字串 |

- 本機連線（TablePlus、pgAdmin、psql）：使用 **Public (External)** 憑證
- 站內其他服務：使用 **Private (Internal)** 憑證或 `POSTGRES_*` 環境變數

---

## 三、執行 Schema

### 方法 A：使用 psql 命令列

```bash
# 使用 Zeabur 提供的連線字串
psql "postgresql://USERNAME:PASSWORD@HOST:PORT/postgres" -f supabase/migrations/zeabur_schema.sql
```

### 方法 B：使用 TablePlus / pgAdmin

1. 建立連線到 Zeabur PostgreSQL
2. 開啟 `supabase/migrations/zeabur_schema.sql`
3. 執行整份 SQL 檔案

### 方法 C：使用 Zeabur 內建工具

若 Zeabur 有提供 Web SQL 編輯器，可將 `zeabur_schema.sql` 內容貼上執行。

---

## 四、Schema 內容概覽

| 資料表 | 用途 |
|--------|------|
| `users` | 使用者帳號 |
| `profiles` | 使用者資料 |
| `user_roles` | 角色權限 (admin/editor/staff/member) |
| `membership_tiers` | 會員等級 |
| `site_settings` | 全域設定（含聯絡資訊） |
| `site_sections` | 各頁區塊內容 |
| `media_assets` | 媒體檔案 |
| `articles` | 文章 |
| `works` | 影音作品 |
| `listings` | 精選物件 |
| `contact_inquiries` | 諮詢表單 |
| `booking_rules` | 預約規則 |
| `booking_exceptions` | 預約例外 |
| `bookings` | 預約紀錄 |

---

## 五、預設 site_settings 資料

Schema 執行後會自動寫入：

- `contact_phone`: 0928-776-755
- `contact_email`: liny14705@gmail.com
- `line_url`: https://lin.ee/gINspHT
- `line_official_id`: @931aeinu
- `service_area`: 楊梅區、埔心

---

## 六、若使用 Supabase 在 Zeabur 部署

若在 Zeabur 部署的是 **Supabase**（含 Auth 與 Storage），請改用原本的 migration：

```bash
# 使用 Supabase 的 migration（含 auth.users、storage）
supabase db push
# 或
psql "$DATABASE_URL" -f supabase/migrations/20260125071203_479c0b94-596c-4ea0-b055-ae6a50bff72c.sql
```

---

## 七、連線至前端專案

在專案 `.env` 中設定 Supabase 或 PostgreSQL 連線：

```
# 若使用 Supabase
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key

# 若使用 Zeabur PostgreSQL 搭配自訂 API
# 需自行建立後端 API 連線到資料庫
```
