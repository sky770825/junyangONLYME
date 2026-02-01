#!/usr/bin/env node
/**
 * 填入 junyang 資料庫初始資料（含圖片 URL）
 * 使用 Unsplash 房產圖片
 */
import 'dotenv/config';
import pg from 'pg';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('請設定 DATABASE_URL');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString });
const q = (sql, params) => pool.query(sql, params);

// Unsplash 房產相關圖片
const IMG = {
  villa: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
  house1: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
  house2: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800',
  interior: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800',
  condo: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
  modern: 'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?w=800',
  article: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800',
};

async function seed() {
  console.log('開始填入 junyang 資料...');

  // Services
  await q(`
    INSERT INTO junyang.services (slug, title, description, icon, features, sort_order)
    VALUES 
      ('video', '短影音拍攝與引流', '專業腳本企劃、實景拍攝、精緻剪輯、精準投放，讓物件曝光最大化', 'video', '["腳本企劃","專業拍攝","精緻剪輯","投放引流"]', 1),
      ('sell', '賣屋委託與免費估價', '精準定價策略、多渠道曝光、專業帶看服務，讓您的房子賣得快又好', 'home', '["免費估價","策略定價","多渠道曝光","專業帶看"]', 2),
      ('buy', '買方找房與貸款策略', '精選物件推薦、議價談判、貸款規劃、稅費試算，一站式購屋服務', 'search', '["精選推薦","議價談判","貸款規劃","稅費試算"]', 3)
    ON CONFLICT (slug) DO NOTHING
  `);
  console.log('  ✓ services');

  // Works
  const works = [
    ['yangmei-luxury-villa', '楊梅豪宅別墅｜獨棟透天實拍', IMG.villa, 'IG', '帶看', '12.5萬', '#'],
    ['puxin-station-condo', '埔心站前新成屋｜三房兩廳開箱', IMG.condo, 'TikTok', '成交', '8.3萬', '#'],
    ['tax-knowledge', '房地合一稅2.0｜省稅攻略大公開', IMG.article, 'YT', '知識', '25.1萬', '#'],
    ['first-home-guide', '首購族必看｜新青安貸款全攻略', IMG.house1, 'IG', '知識', '18.7萬', '#'],
    ['yangmei-daily', '楊梅生活日常｜在地人帶你逛市區', IMG.modern, 'TikTok', '生活', '6.2萬', '#'],
    ['sold-story', '三個月賣出！屋主真實心得分享', IMG.interior, 'YT', '成交', '9.8萬', '#'],
  ];
  for (const [slug, title, thumb, platform, category, views, videoUrl] of works) {
    await q(`
      INSERT INTO junyang.works (slug, title, thumbnail_url, video_url, platform, category, views, sort_order, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 0, true)
      ON CONFLICT (slug) DO NOTHING
    `, [slug, title, thumb, videoUrl, platform, category, views]);
  }
  console.log('  ✓ works');

  // Listings
  const listings = [
    ['yangmei-villa-a1', '楊梅站前豪華別墅', 2880, 68.5, '4房2廳3衛', '楊梅區', '透天別墅', true, '近學區・雙車庫', IMG.villa, [IMG.villa, IMG.house1, IMG.interior]],
    ['puxin-condo-b2', '埔心捷運宅三房', 1280, 42.3, '3房2廳2衛', '楊梅區', '電梯大樓', true, '步行3分鐘到站', IMG.condo, [IMG.condo, IMG.interior]],
    ['yangmei-townhouse-c3', '楊梅市區透天厝', 1580, 52.1, '4房2廳2衛', '楊梅區', '透天厝', true, '獨立車庫・前後院', IMG.house1, [IMG.house1, IMG.house2]],
    ['puxin-studio-d4', '埔心小資首購宅', 588, 18.6, '1房1廳1衛', '楊梅區', '電梯大樓', false, '總價低・適合首購', IMG.modern, [IMG.modern]],
    ['yangmei-luxury-e5', '楊梅高鐵特區豪宅', 3680, 85.2, '4房2廳3衛', '楊梅區', '電梯大樓', true, '高鐵5分鐘・豪裝', IMG.villa, [IMG.villa, IMG.interior]],
    ['puxin-family-f6', '埔心溫馨家庭宅', 980, 35.8, '3房2廳1衛', '楊梅區', '公寓', false, '近市場・生活機能佳', IMG.house2, [IMG.house2]],
  ];
  for (const [slug, title, price, size, layout, area, type, parking, highlight, thumb, images] of listings) {
    await q(`
      INSERT INTO junyang.listings (slug, title, price, size, layout, area, property_type, has_parking, highlight, thumbnail_url, images, is_active, sort_order)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, true, 0)
      ON CONFLICT (slug) DO NOTHING
    `, [slug, title, price, size, layout, area, type, parking, highlight, thumb, images]);
  }
  console.log('  ✓ listings');

  // Articles（2025 年標題與封面圖，詳細內容請執行 update-article-content.mjs）
  const articles = [
    ['house-land-tax-2024', '2025房地合一稅完整攻略｜自用住宅如何省稅？', '房地合一稅2.0自用住宅享400萬以下免稅...', '房地合一稅', 8, 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600'],
    ['new-youth-loan-guide', '新青安貸款全攻略｜2025首購族必看的優惠條件', '2025年新青安最高1,000萬、最長40年...', '貸款', 6, 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600'],
    ['transfer-costs-guide', '房屋過戶費用試算｜2025買賣雙方各要付多少？', '買房除了頭期款，還有契稅、印花稅...', '過戶費用', 5, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600'],
    ['yangmei-market-2024', '2025楊梅埔心房市趨勢｜哪些區域最有潛力？', '2025年楊梅埔心每坪約22～26萬元...', '市場分析', 10, 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600'],
    ['tax-saving-tips', '2025合法節稅五大技巧｜讓你買賣房屋更划算', '善用重購退稅、自用住宅優惠...', '節稅', 7, 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600'],
    ['mortgage-comparison', '2025房貸利率比較｜各銀行方案優缺點分析', '2025年新青安1.775%最低...', '貸款', 8, 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600'],
  ];
  for (const [slug, title, excerpt, category, readTime, cover] of articles) {
    await q(`
      INSERT INTO junyang.articles (slug, title, excerpt, category, read_time, cover_image_url, status, published_at)
      SELECT $1, $2, $3, $4, $5, $6, 'published', now()
      WHERE NOT EXISTS (SELECT 1 FROM junyang.articles WHERE slug = $1)
    `, [slug, title, excerpt, category, readTime, cover]);
  }
  console.log('  ✓ articles');

  // Reviews
  const reviews = [
    ['王先生', '賣方', 5, '濬瑒非常專業，用短影音幫我的房子曝光，兩個月就成交！價格比預期還好，非常感謝！', '2024-01'],
    ['李小姐', '買方', 5, '第一次買房很緊張，濬瑒從看房、議價到貸款都很有耐心地解說，讓我買到理想的房子。', '2024-01'],
    ['陳太太', '賣方', 5, '原本擔心舊公寓不好賣，沒想到透過專業的影片行銷，很快就找到買家，而且服務態度超好！', '2023-12'],
    ['張先生', '買方', 5, '濬瑒對楊梅地區非常熟悉，推薦的物件都很符合需求，省了我很多時間，大推！', '2023-12'],
    ['林小姐', '短影音合作', 5, '請濬瑒幫我的物件拍攝短影音，成效超乎預期！詢問度暴增，果然專業的事要交給專業的人。', '2023-11'],
  ];
  for (const [name, type, rating, content, displayDate] of reviews) {
    await q(`
      INSERT INTO junyang.reviews (name, type, rating, content, display_date, sort_order)
      VALUES ($1, $2, $3, $4, $5, 0)
    `, [name, type, rating, content, displayDate]);
  }
  console.log('  ✓ reviews');

  console.log('junyang 資料填入完成。');
  pool.end();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
