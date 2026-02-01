# 從房屋網站同步物件資料

## 📋 說明

有兩種方式可將房屋網站（flyjung168.pages.dev / junyang666-main）的物件同步到個人形象網站的 `junyang` 資料庫：

1. **從 junyang666-main 專案直接讀取**（推薦）— 使用 `sync-from-junyang666.mjs`
2. **手動填入資料** — 使用 `sync-from-flyjung.mjs`（需手動編輯腳本）

---

## 方式一：從 junyang666-main 專案同步（推薦）

### 前置條件

- 已將 **junyang666-main** 專案加入同一個工作區（與「個人形象網站」並列於同一層，例如都在 `Downloads` 下）
- 或設定環境變數 `JUNYANG666_PATH` 指向 junyang666-main 的絕對路徑

### 執行

```bash
# 在「個人形象網站」目錄下
node scripts/sync-from-junyang666.mjs
```

- **首次同步**：會新增所有從 `property-data.js` 讀到的物件
- **再次執行**：依 `slug`（物件 id，如 prop-001）比對，已存在則更新、不存在則新增
- **清空後重來**：加上 `--clean` 會先刪除資料庫內所有物件再同步  
  `node scripts/sync-from-junyang666.mjs --clean`
- **僅同步基本資料（不覆寫照片）**：加上 `--basic-only` 時，更新時只會寫入標題、價格、格局、區域、地址等基本欄位，**不會覆寫** `images`、`thumbnail_url`，方便在後台自行上傳照片後仍可定期同步基本資料。  
  `node scripts/sync-from-junyang666.mjs --basic-only`

### 環境變數（可選）

| 變數 | 說明 |
|------|------|
| `DATABASE_URL` | junyang 資料庫連線（必填，通常放在 .env） |
| `JUNYANG666_PATH` | junyang666-main 專案路徑，預設為 `../junyang666-main` |
| `FLYJUNG_IMAGE_BASE` | 圖片基礎 URL，預設為 `https://flyjung168.pages.dev`（封面與照片皆用此基礎） |
| `FLYJUNG_DETAIL_BASE` | 詳情頁基礎 URL，用於自動產生 detail_url，預設同 FLYJUNG_IMAGE_BASE |

### 欄位對應

| junyang666 (property-data.js) | junyang.listings |
|-------------------------------|------------------|
| id / number | slug（id 優先，如 prop-001） |
| title | title |
| price（如 "896萬"） | price（數字） |
| total_area / main_area（如 "40.08坪"） | size（數字） |
| layout | layout |
| address | address |
| building_type | property_type |
| parking / parking_space | has_parking（有無車位） |
| features[0] / statusText | highlight |
| description / features | description |
| images（相對路徑） | images、thumbnail_url（**第一張即封面**，會加上 FLYJUNG_IMAGE_BASE） |
| 物件編號（TW00001） | **detail_url**（對應 flyjung168 該物件的「詳細資訊」獨立網址：`property-detail.html?number=TW00001`） |

**對應方式**：以 flyjung168 詳情頁上的「物件編號」為準。請開啟 [flyjung168](https://flyjung168.pages.dev/) 每個物件的詳細資訊頁，將頁面上的**物件編號**（如 TW00001）填到對照表：

1. **對照表**：`scripts/flyjung-listing-number-map.json`  
   - 鍵＝精選物件**標題**（與 property-data.js 或 DB 一致）  
   - 值＝flyjung168 該頁的**物件編號**（如 TW00001）  
2. 同步時會**優先**依此對照表設定 detail_url；若某筆標題未在表內，則用 property-data 的 `listing_number`，再無則依房型+順序推導。
3. 精選物件卡片的點擊已改為**單一** `window.open`，避免一次開多個視窗。

**驗證**：執行 `node scripts/verify-listing-detail-urls.mjs` 可列出目前 DB 內每筆的名稱與 detail_url，方便核對與 flyjung168 是否一致。

---

## 方式二：手動填入資料（sync-from-flyjung.mjs）

當無法直接讀取 junyang666-main 專案時，可編輯 `scripts/sync-from-flyjung.mjs` 手動填入資料後執行。

### 1. 填入完整物件資料

編輯 `scripts/sync-from-flyjung.mjs` 檔案，填入每個物件的完整資料：

```javascript
{
  slug: 'longke-2br-parking', // 物件唯一識別碼
  title: '龍科兩房雙衛開窗車',
  address: '桃園市龍潭區○○路○○號', // ⚠️ 填入完整地址
  area: '龍潭區',
  price_total: 880, // ⚠️ 填入總價 (單位:萬元)
  area_ping: 25.5, // ⚠️ 填入坪數
  layout: '2房2廳1衛',
  property_type: '電梯大樓', // 選項: '電梯大樓', '透天別墅', '華廈', '公寓', '店面'
  age_years: 5, // 屋齡
  floor_info: '5/12', // 樓層資訊,例如 '5樓/共12樓'
  has_parking: true,
  parking_type: '坡道平面', // 選項: '機械', '坡道平面', '其他'
  orientation: '南', // 朝向: '東', '西', '南', '北', '東南', '西南' 等
  features: ['近龍潭科學園區', '雙衛浴', '採光佳'], // 特色標籤
  cover_image_url: 'https://...', // 封面圖片 URL（可直接填外部詳情頁第一張照片 URL）
  images: ['https://...', 'https://...'], // 其他圖片 URL 陣列
  description: '近龍潭科學園區...',
  highlights: ['近龍科', '雙衛', '有車位'], // 3-5 個重點標籤
  status: 'available', // 狀態: 'available' (可售), 'sold' (已售), 'reserved' (預約中)
  detail_url: 'https://flyjung168.pages.dev/property-detail.html?number=2-1', // 詳細資料外部連結（精選物件點擊開新分頁）
}
```

### 2. 執行同步

```bash
node scripts/sync-from-flyjung.mjs
```

### 3. 腳本行為

- **新物件**: 如果 `slug` 不存在於資料庫,會新增該物件
- **現有物件**: 如果 `slug` 已存在,會更新該物件的所有資料
- **跳過物件**: 如果 `price_total` 或 `area_ping` 為 0,會跳過不插入(但會更新已存在的)

## 📝 資料來源

目前腳本中已預填以下物件(來自 flyjung168.pages.dev):

1. 龍科兩房雙衛開窗車
2. 龍潭百年大鎮雙車別墅
3. 頭重溪公園旁 3+1+車
4. 中山北精華段黃金店面
5. 瑞塘國小旁雙金透店
6. 獨家金蘋果近龍科別墅
7. 楊梅國中景觀三房加車位
8. 輕屋齡新雪梨兩房車

## 🔄 如何從 flyjung168 網站獲取資料?

1. 開啟 https://flyjung168.pages.dev/
2. 點擊每個物件的「詳細資訊」，會開啟詳情頁（網址例：`property-detail.html?number=2-1`）
3. 記錄以下資訊:
   - **詳細資料外部連結 (detail_url)**：詳情頁完整網址，例 `https://flyjung168.pages.dev/property-detail.html?number=2-1`
   - **封面照片 (cover_image_url)**：可直接用詳情頁第一張照片的 URL
   - 總價 (price_total)
   - 坪數 (area_ping)
   - 完整地址 (address)
   - 樓層 (floor_info)
   - 屋齡 (age_years)
   - 房型 (layout)
   - 物件類型 (property_type)
   - 特色標籤 (features, highlights)
   - 其他圖片 URL (images)

## 🎯 同步後效果

執行成功後,這些物件會出現在:

- **前台**: http://localhost:8084/listings (精選物件頁面)
- **後台**: http://localhost:8084/admin/listings (管理介面)

## 從 Supabase 同步物件圖片（只同步「物件」部分，不換掉整個專案的 Supabase）

若物件照片放在**另一個** Supabase 專案（例如 cnzqtuuegdqwkgvletaa），可只讓「物件圖片同步」連到該專案，**登入、媒體庫、site_sections 等仍用原本的 Supabase**。

在 `.env` 加上（或修改為）**物件專用**的 Supabase，例如：

```env
# 物件照片所在的 Supabase（只給同步腳本用，不影響前端登入等）
SUPABASE_SYNC_URL="https://cnzqtuuegdqwkgvletaa.supabase.co"
SUPABASE_SYNC_KEY="該專案的 anon / publishable key"
```

- 未設定時，同步腳本會改用 `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY`。
- 設定後，只有 `sync-listing-images-from-supabase.mjs` 和 `list-supabase-media.mjs` 會連到這個專案。

### 方式 A：該 Supabase 有 `listings` 表且欄位一致

若該專案的 `public.listings` 已有資料，且每筆有 `slug`、`images`、`thumbnail_url`，且 **slug 與 Zeabur junyang.listings 一致**（例如都是 `prop-001`）：

```bash
node scripts/sync-listing-images-from-supabase.mjs
```

腳本會依 `slug` 把該 Supabase 的 `images`、`thumbnail_url` 寫入 Zeabur，前台就會顯示該專案的照片。

### 方式 B：照片在媒體庫 / Storage，沒有 listings 表

若照片是上傳到 **Supabase Storage** 或 **media_assets**，沒有對應的 Supabase `listings` 表：

1. 開啟 **後台 → 精選物件**（`/admin/listings`）
2. 編輯每個物件，用「**從媒體庫選擇**」或「**上傳圖片**」選入/上傳照片
3. 儲存後，圖片網址會寫入 Zeabur，前台即會顯示

### 從 Supabase Storage 依「網站編號」同步圖片（sync-listing-images-from-supabase-storage.mjs）

若照片在 **Supabase Storage** 的 `junyang666/properties/` 底下，且資料夾名稱使用**網站編號**（與 property-data.js 的 `number` 一致，如 `2-1`、`3-1`、`4-5`）：

```bash
node scripts/sync-listing-images-from-supabase-storage.mjs
```

- **編號對照**：腳本會讀取 **junyang666-main 的 property-data.js**，用每筆物件的 `number` → `id`（轉成 slug）建立對照。Storage 資料夾名稱（如 `2-1`）會對應到 Zeabur 的 `slug`（如 `prop-001`）。
- 若找不到 property-data.js（例如未加入 junyang666-main 工作區），會使用腳本內建備援表；可設 `JUNYANG666_PATH` 指向 junyang666-main 路徑。
- 預期 Storage 結構：`junyang666/properties/external/<房型代碼>/<物件編號>/` 或 `internal/...`，其中 `<物件編號>` 即網站編號。

### 檢查該 Supabase 裡有哪些媒體（含 Storage junyang666）

```bash
node scripts/list-supabase-media.mjs
```

會列出：`listings` 筆數、`media_assets` 前 20 筆、所有 Storage buckets、`media/listings/`、以及 **Storage 的 junyang666**（若為 bucket 則列 bucket 根目錄，若為 `media/junyang666` 則列該資料夾）。

---

## 🛠️ 疑難排解

### 問題: 執行後顯示「跳過 (待填入資料)」

**原因**: `price_total` 或 `area_ping` 為 0

**解決**: 編輯腳本,填入正確的價格和坪數,然後重新執行

### 問題: 圖片無法顯示

**原因**: 圖片 URL 無效或無法訪問

**解決**: 
- 使用 Unsplash 的圖片 URL (如腳本預設)
- 或上傳圖片到 Supabase Storage,使用 Supabase 的圖片 URL
- 或使用其他可公開訪問的圖片 URL

## 📚 相關檔案

- `scripts/sync-from-flyjung.mjs` - 同步腳本
- `api/server.mjs` - API 伺服器 (提供物件 CRUD)
- `src/pages/Listings.tsx` - 前台物件列表頁面
- `src/pages/admin/AdminListings.tsx` - 後台物件管理頁面
