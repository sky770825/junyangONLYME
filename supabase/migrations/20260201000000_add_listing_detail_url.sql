-- 物件外部詳情頁網址：有值時前台點擊開新分頁前往（如 flyjung 房屋頁）
ALTER TABLE junyang.listings ADD COLUMN IF NOT EXISTS detail_url TEXT;
