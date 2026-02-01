# 房產知識文章編輯器：現況與優化實作規劃

## 一、後台「房產知識」文章編輯／新增現況

### 1.1 目前設計摘要

| 項目 | 現況 |
|------|------|
| **編輯頁** | `src/pages/admin/AdminArticleEditor.tsx` |
| **內容編輯** | 單一 `<Textarea>`，標示為「內容 (Markdown)」，約 15 行、等寬字型 |
| **內容儲存** | API 原樣儲存字串到 `junyang.articles.content`（後端不轉換格式） |
| **前台顯示** | `ArticleDetail.tsx` 用 `dangerouslySetInnerHTML({ __html: article.content })` 渲染，**預期為 HTML** |
| **封面圖** | 側欄「封面圖片」僅一個 URL 輸入框，無媒體選擇器、無上傳 |
| **其他欄位** | 標題、Slug、摘要、分類、標籤、狀態、排程、閱讀時間、SEO 標題／描述 |

### 1.2 現有資源（可複用）

- **MediaPicker**（`src/components/admin/MediaPicker.tsx`）
  - 媒體庫列表（Supabase `media_assets`）
  - 上傳到 Supabase Storage `media` bucket，並寫入 `media_assets`
  - 支援「選多張」或「選一張」、搜尋、確認後回傳 URL 陣列
- **ListingImageManager** 已在案源管理使用 MediaPicker，可參考整合方式。
- **AdminMedia** 已有媒體庫管理與上傳流程。

### 1.3 目前問題與可優化點

1. **內容格式不一致**  
   編輯器標示為 Markdown，但前台當 HTML 渲染，若真的存 Markdown 會變成純文字顯示。需二選一：  
   - 改為 **HTML 儲存**，並用所見即所得編輯器產出 HTML；或  
   - 改為 **Markdown 儲存**，前台用 Markdown 轉 HTML 再 `dangerouslySetInnerHTML`（或專用 Markdown 元件）。

2. **編輯體驗**  
   純 Textarea 無工具列、無預覽、無插入圖片／連結／影片的快捷操作，對非技術人員不直覺。

3. **封面圖**  
   僅能貼 URL，無法從媒體庫選圖或上傳，與案源管理的體驗不一致。

4. **內文圖片／連結／影片**  
   若維持 Markdown，需手寫 `![alt](url)`、`[text](url)`、嵌入語法；若改為富文本，需在編輯器內提供對應按鈕與流程。

---

## 二、建議方向：採用「富文本編輯器」

為達到「介面直覺、便利」，建議：

- **內容格式**：改為儲存 **HTML**（或保留 Markdown 但由編輯器產出，並在顯示端統一轉成 HTML）。
- **編輯元件**：使用一套 **所見即所得（WYSIWYG）** 的 React 編輯器，例如 **Tiptap** 或 **Lexical**，並在工具列提供：
  - 圖片插入（含從媒體庫選擇、上傳、外連 URL）
  - 連結新增／編輯
  - 影片嵌入（YouTube / Vimeo / iframe）

以下規劃皆以「在富文本編輯器中實作」為前提；若日後決定維持 Markdown，可改為「Markdown 編輯器 + 工具列插入語法」的對應方案。

---

## 三、具體會實作的內容（僅規劃，尚未實作）

### 3.1 圖片放置

**目標**：在文章內文任意位置插入圖片，並可選來源（媒體庫／上傳／URL）。

| 項目 | 說明 |
|------|------|
| **編輯器內行為** | 游標處或選取區插入一張圖片；可設定 alt、標題（title）、選填寬度／對齊（依編輯器擴充而定）。 |
| **圖片來源** | 1）**從媒體庫選擇**：開啟現有 `MediaPicker`（`multiple: false`），選一張後取得 URL，由編輯器插入 `<img src="..." alt="..." />` 或對應節點。2）**上傳新圖**：在 MediaPicker 的「上傳新圖」流程完成後取得 URL，同上插入。3）**輸入圖片 URL**：在編輯器工具列「插入圖片」中提供「輸入網址」欄位，驗證為合法 URL 後插入。 |
| **UI 流程** | 工具列按鈕「插入圖片」→ 彈出 Dialog：Tab「媒體庫」／「上傳」／「輸入網址」→ 選定後插入至目前游標並關閉。 |
| **儲存格式** | 編輯器輸出 HTML，`content` 欄位存 HTML 字串；內文圖片即為 `<img>` 標籤。 |
| **前台** | 維持 `ArticleDetail` 以 `dangerouslySetInnerHTML` 渲染 `content`；若有需要可在全局或該區塊的 CSS 中對 `.prose img` 做最大寬度、圓角等樣式。 |
| **可複用** | 使用現有 `MediaPicker`，僅需在文章編輯頁引入並在「插入圖片」Dialog 中包一層（單選模式 + 輸入 URL 的 Tab）。 |

**實作要點**（開發時再做）：

- 在富文本編輯器（如 Tiptap）註冊 Image extension，支援 `src`、`alt`、`title`。
- 新增元件 `ArticleImageInsertDialog`：內含 MediaPicker（單選）+ 手動輸入 URL + 確認／取消，確認時回傳 URL（及選填 alt），由編輯器指令插入圖片節點。

---

### 3.2 新增連結

**目標**：對選取文字或游標位置插入／編輯超連結，支援內部路徑與外部 URL。

| 項目 | 說明 |
|------|------|
| **編輯器內行為** | 選取文字後按「插入連結」→ 輸入 URL 與選填「開新分頁」→ 產生 `<a href="..." target="_blank" rel="noopener">選取文字</a>`；若未選取則可輸入「連結文字 + URL」，插入一整段連結。 |
| **編輯現有連結** | 游標在連結上時，工具列顯示「編輯連結」或泡泡選單，可改 URL、改文字、移除連結。 |
| **UI** | 工具列按鈕「連結」→ 彈出小型 Popover/Dialog：URL 輸入、選填「在新分頁開啟」勾選、確定／取消。 |
| **儲存格式** | HTML 中的 `<a href="...">`，由編輯器產出並寫入 `content`。 |
| **前台** | 不需改動，現有 `ArticleDetail` 渲染 HTML 即會正確顯示連結；可統一在該區塊為 `a` 加 `target="_blank"` 與 `rel="noopener noreferrer"`（若編輯器未帶）。 |

**實作要點**（開發時再做）：

- 使用編輯器內建或擴充的 Link 功能（Tiptap 有 `Link` extension）。
- 自訂「插入／編輯連結」的 Popover：欄位 URL、選填「新分頁」、套用／取消，呼叫編輯器 `setLink`/`unsetLink` 等 API。

---

### 3.3 影片嵌入

**目標**：在內文插入 YouTube、Vimeo 等影片，以響應式 iframe 方式呈現。

| 項目 | 說明 |
|------|------|
| **支援來源** | 第一階段：**YouTube**、**Vimeo**（貼分享連結或嵌入連結即可）。第二階段（選做）：一般 **iframe 嵌入網址**（需白名單或審核）。 |
| **編輯器內行為** | 游標處插入「影片塊」：使用者貼上 YouTube/Vimeo 連結 → 解析出 video id → 儲存為自訂節點或 HTML（見下）。 |
| **URL 解析** | YouTube：`https://www.youtube.com/watch?v=ID` 或 `https://youtu.be/ID` → 取 `ID`。Vimeo：`https://vimeo.com/ID` → 取 `ID`。前端組出對應 embed URL（`https://www.youtube.com/embed/ID`、`https://player.vimeo.com/video/ID`）。 |
| **儲存格式** | 方案 A：存成自訂 HTML 區塊，例如 `<div class="embed-video" data-provider="youtube" data-video-id="ID">...</div>`，前台再轉成 iframe。方案 B：直接存 `<figure class="embed-video"><iframe src="..."></iframe></figure>`。建議先用方案 B，簡單且前台不需再解析。 |
| **前台顯示** | 在 `ArticleDetail` 的 `.prose` 區塊內，對 iframe 或 `.embed-video` 做響應式樣式（例如 16:9 比例、max-width）。 |
| **UI** | 工具列「插入影片」→ Dialog：輸入 YouTube 或 Vimeo 連結 → 即時預覽縮圖或 iframe（選做）→ 確認後插入到游標位置。 |

**實作要點**（開發時再做）：

- 編輯器須支援「自訂節點」或「iframe 節點」（Tiptap 可自訂 Node）。
- 新增 `ArticleVideoInsertDialog`：輸入框、解析 URL 取得 provider + id、驗證通過後回傳 embed URL 或結構，由編輯器插入對應節點或 HTML。
- 前台若需統一比例與安全設定，可在渲染後用一小段 script 或 React 元件將 `data-video-id` 轉成 iframe（若採方案 A）。

---

## 四、建議實作順序與檔案變更摘要

1. **選定並整合富文本編輯器**  
   在 `AdminArticleEditor` 將「內容」從 `<Textarea>` 改為 Tiptap（或 Lexical）編輯器，確認基本段落、標題、粗體、列表可寫入並以 HTML 存進 `content`，且 `ArticleDetail` 顯示正常。

2. **封面圖片改為 MediaPicker**  
   側欄「封面圖片」改為按鈕「選擇圖片」開啟 MediaPicker（單選），選定後寫入 `form.cover_image_url`；保留「輸入 URL」為選填或次要 Tab，與現有欄位相容。

3. **連結功能**  
   在編輯器工具列加入「連結」按鈕與編輯連結 Popover，實作 3.2。

4. **圖片放置**  
   在編輯器工具列加入「插入圖片」、實作 `ArticleImageInsertDialog`（含 MediaPicker + URL 輸入），實作 3.1。

5. **影片嵌入**  
   在編輯器加入「插入影片」與 `ArticleVideoInsertDialog`、自訂影片節點或 iframe 區塊，實作 3.3。

**預期涉及檔案**（實際以開發為準）：

- `src/pages/admin/AdminArticleEditor.tsx`：改為富文本編輯器、整合封面 MediaPicker、插入圖片／連結／影片的入口。
- 新增：`src/components/admin/ArticleImageInsertDialog.tsx`（或類似命名）。
- 新增：`src/components/admin/ArticleVideoInsertDialog.tsx`（或類似命名）。
- 若使用 Tiptap：新增 `src/components/admin/ArticleEditor.tsx`（或 `RichTextEditor.tsx`）包裝 Tiptap + 工具列 + 上述 Dialog。
- `src/pages/ArticleDetail.tsx`：若有自訂標籤或 class，可補上對應的 prose 樣式（圖片、影片 iframe）。
- `package.json`：加入所選編輯器套件（如 `@tiptap/react`、`@tiptap/starter-kit`、`@tiptap/extension-image`、`@tiptap/extension-link` 等）。

---

## 五、小結

- **現況**：文章內容為單一 Markdown 用法的 Textarea，但前台以 HTML 渲染；封面僅 URL 輸入，無媒體庫；無內文圖片／連結／影片的圖形化操作。
- **優化方向**：改用富文本編輯器、內容改為 HTML、封面改用 MediaPicker，並在編輯器內實作「圖片放置」「新增連結」「影片嵌入」三項功能。
- **上述 3.1～3.3 為具體會實作的內容與流程**；實際程式碼與 API 變更依開發時再落實，本文件不進行實作。
