# 全局檢查報告

**檢查日期：** 2025-02-01

---

## 一、已修復項目（本次完成）

| 項目 | 說明 |
|------|------|
| **`.gitignore` 缺少 `.env`** | 已加入 `.env`、`.env.local`、`.env.*.local`，避免將資料庫連線與 API Key 提交到版控。**若專案曾 commit 過 `.env`，請務必輪換 `DATABASE_URL` 與 API Key。** |
| **ESLint 空介面** | `command.tsx`、`textarea.tsx` 的空介面改為 `type ... = ...`，消除 2 個 error。 |
| **tailwind.config.ts require** | `require("tailwindcss-animate")` 改為 ESM `import tailwindcssAnimate from "tailwindcss-animate"`，消除 1 個 error。 |

---

## 二、建議後續處理

### 1. ESLint 仍存在 40 個問題（31 errors、9 warnings）

- **31 個 `@typescript-eslint/no-explicit-any`**  
  位置：`src/lib/api.ts`、`src/hooks/useJunyangData.ts`、`src/pages/Works.tsx`、多個 `src/pages/admin/*.tsx`。  
  建議：為 API 回傳與事件參數定義介面或型別（或使用 `unknown` / `Record<string, unknown>`），逐步替換 `any`。
- **9 個 `react-refresh/only-export-components`**  
  多為 shadcn/ui 與 `AuthContext` 同時 export 元件與變數/函式。可選擇：將常數或函式移到單獨檔案，或在該檔案加上 `// eslint-disable-next-line`（若刻意維持現狀）。
- **1 個 `react-hooks/exhaustive-deps`**  
  `AdminArticleEditor.tsx` 的 `useEffect` 依賴 `fetchArticle` 未列入。可將 `fetchArticle` 用 `useCallback` 包住並加入依賴，或依需求加上註解說明為何不加入。

### 2. 建置產物體積

- 主 JS chunk 約 **1.37 MB**（gzip 約 406 KB），Vite 會提示 >500 KB。  
  若要在意首屏載入，可考慮：  
  - 對後台路由（`/admin/*`）或大型套件使用 `React.lazy` + `Suspense` 做 code splitting；  
  - 或暫時提高 `build.chunkSizeWarningLimit` 僅關閉警告。

### 3. 環境變數與安全

- 已確保 `.env` 不會被 commit。  
- 建議新增 **`.env.example`**（只列變數名、不寫真實值），方便協作與部署時對照，例如：  
  `DATABASE_URL=`, `JUNYANG_API_KEY=`, `VITE_JUNYANG_API_KEY=`, `VITE_SUPABASE_*`, `SUPABASE_SYNC_*` 等。

### 4. 資料庫與腳本

- **同步腳本**：`scripts/sync-from-junyang666.mjs`（含 `--basic-only`）需在具備 `DATABASE_URL` 的環境下手動執行，尚未在本次檢查中實際跑過。  
- **站點設定**：`junyang.site_settings` 的 UPSERT 假設 `key` 為 UNIQUE；若實際 schema 不同，需補 migration 或調整寫入邏輯。

### 5. Supabase 顧問

- 本次未成功取得 Supabase Security/Performance Advisors（連線逾時）。  
  建議在 Supabase Dashboard 手動查看 Advisors，確認 RLS、索引與用量。

---

## 三、目前狀態摘要

| 項目 | 狀態 |
|------|------|
| `npm run build` | ✅ 通過 |
| `npm run lint` | ⚠️ 40 個問題（31 errors、9 warnings） |
| 安全：`.env` 不被 commit | ✅ 已納入 `.gitignore` |
| 既有功能（文章編輯、物件精選、站點設定、Contact/Footer 動態內容） | 依先前實作，無額外變更 |

若要讓 `npm run lint` 完全通過，優先處理 31 個 `any` 型別與 1 個 `exhaustive-deps`；`react-refresh` 可視需求放寬或重構。
