/**
 * 從 flyjung168.pages.dev 同步物件資料到 junyang 資料庫
 * 使用方式: node scripts/sync-from-flyjung.mjs
 */
import 'dotenv/config';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('❌ 請在 .env 設定 DATABASE_URL');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString });

/**
 * 請根據 https://flyjung168.pages.dev/ 的實際資料修改以下內容
 *
 * 詳細資料外部連結 (detail_url): 點擊精選物件卡片會開新分頁連到該網址。
 * 格式例: https://flyjung168.pages.dev/property-detail.html?number=2-1
 * 封面照片 (cover_image_url): 可直接填外部詳情頁的第一張照片 URL。
 *
 * 從網站上可見的資訊:
 * - 龍科兩房雙衛開窗車
 * - 龍潭百年大鎮雙車別墅
 * - 頭重溪公園旁 3+1+車
 * - 中山北精華段黃金店面
 * - 瑞塘國小旁雙金透店
 * - 獨家金蘋果近龍科別墅
 * - 楊梅國中景觀三房加車位
 * - 輕屋齡新雪梨兩房車
 *
 * slug 格式: 使用拼音或英文,例如 'longke-2br-parking'
 */
const listings = [
  {
    slug: 'longke-2br-parking',
    title: '龍科兩房雙衛開窗車',
    address: '桃園市龍潭區', // 請填入完整地址
    area: '龍潭區',
    price_total: 0, // 請填入總價(單位:萬元)
    area_ping: 0, // 請填入坪數
    layout: '2房2廳1衛', // 請根據實際調整
    property_type: '電梯大樓', // 或 '透天別墅', '華廈', '公寓'
    age_years: 0, // 屋齡
    floor_info: '', // 樓層資訊,例如 '5/12'
    has_parking: true,
    parking_type: '坡道平面', // 或 '機械', '坡道平面', '其他'
    orientation: '南', // 朝向
    features: ['近龍潭科學園區', '雙衛浴', '採光佳'],
    cover_image_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800', // 可改為外部詳情頁第一張圖 URL
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800',
    ],
    description: '近龍潭科學園區，雙衛浴設計，採光佳，交通便利。',
    highlights: ['近龍科', '雙衛', '有車位'],
    status: 'available',
    detail_url: 'https://flyjung168.pages.dev/property-detail.html?number=', // 請填入對應編號，例 ?number=2-1
  },
  {
    slug: 'longtan-bainianqu-villa',
    title: '龍潭百年大鎮雙車別墅',
    address: '桃園市龍潭區',
    area: '龍潭區',
    price_total: 0, // 請填入
    area_ping: 0,
    layout: '4房2廳3衛',
    property_type: '透天別墅',
    age_years: 0,
    floor_info: '4層樓',
    has_parking: true,
    parking_type: '坡道平面',
    orientation: '南',
    features: ['雙車位', '前後院', '獨立產權'],
    cover_image_url: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800',
    images: [
      'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800',
    ],
    description: '百年社區，透天別墅，雙車位，前後院設計。',
    highlights: ['雙車位', '別墅', '前後院'],
    status: 'available',
    detail_url: '',
  },
  {
    slug: 'touzhongxi-park-3plus1',
    title: '頭重溪公園旁 3+1+車',
    address: '桃園市楊梅區',
    area: '楊梅區',
    price_total: 0,
    area_ping: 0,
    layout: '3房2廳2衛',
    property_type: '電梯大樓',
    age_years: 0,
    floor_info: '',
    has_parking: true,
    parking_type: '坡道平面',
    orientation: '東南',
    features: ['公園第一排', '3+1房', '近學區'],
    cover_image_url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
    images: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
    ],
    description: '頭重溪公園旁，3+1房格局，近學區，生活機能佳。',
    highlights: ['公園旁', '3+1房', '近學區'],
    status: 'available',
    detail_url: '',
  },
  {
    slug: 'zhongshanbei-store',
    title: '中山北精華段黃金店面',
    address: '桃園市楊梅區',
    area: '楊梅區',
    price_total: 0,
    area_ping: 0,
    layout: '店面',
    property_type: '店面',
    age_years: 0,
    floor_info: '1-2樓',
    has_parking: false,
    parking_type: '',
    orientation: '東',
    features: ['黃金地段', '人潮多', '適合開店'],
    cover_image_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    ],
    description: '中山北路精華地段，黃金店面，人潮多，適合開店。',
    highlights: ['黃金店面', '人潮多', '中山北路'],
    status: 'available',
    detail_url: '',
  },
  {
    slug: 'ruitang-store-villa',
    title: '瑞塘國小旁雙金透店',
    address: '桃園市楊梅區',
    area: '楊梅區',
    price_total: 0,
    area_ping: 0,
    layout: '5房3廳4衛',
    property_type: '透天別墅',
    age_years: 0,
    floor_info: '4層樓',
    has_parking: true,
    parking_type: '坡道平面',
    orientation: '南',
    features: ['雙金店面', '透天', '近瑞塘國小'],
    cover_image_url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800',
    images: [
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800',
    ],
    description: '瑞塘國小旁，雙金店面透天，適合自住或投資。',
    highlights: ['雙金店面', '透天', '近學區'],
    status: 'available',
    detail_url: '',
  },
  {
    slug: 'jingpingguo-longke-villa',
    title: '獨家金蘋果近龍科別墅',
    address: '桃園市龍潭區',
    area: '龍潭區',
    price_total: 0,
    area_ping: 0,
    layout: '4房2廳3衛',
    property_type: '透天別墅',
    age_years: 0,
    floor_info: '4層樓',
    has_parking: true,
    parking_type: '坡道平面',
    orientation: '南',
    features: ['近龍科', '金蘋果社區', '獨棟別墅'],
    cover_image_url: 'https://images.unsplash.com/photo-1600585154363-67eb9e2e2099?w=800',
    images: [
      'https://images.unsplash.com/photo-1600585154363-67eb9e2e2099?w=800',
    ],
    description: '金蘋果社區，近龍潭科學園區，獨棟別墅。',
    highlights: ['近龍科', '別墅', '金蘋果社區'],
    status: 'available',
    detail_url: '',
  },
  {
    slug: 'yangmei-junior-3br-parking',
    title: '楊梅國中景觀三房加車位',
    address: '桃園市楊梅區',
    area: '楊梅區',
    price_total: 0,
    area_ping: 0,
    layout: '3房2廳2衛',
    property_type: '電梯大樓',
    age_years: 0,
    floor_info: '高樓層',
    has_parking: true,
    parking_type: '坡道平面',
    orientation: '南',
    features: ['景觀三房', '近楊梅國中', '高樓層'],
    cover_image_url: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800',
    images: [
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800',
    ],
    description: '楊梅國中旁，景觀三房，高樓層視野佳，附車位。',
    highlights: ['景觀三房', '近學區', '高樓層'],
    status: 'available',
    detail_url: '',
  },
  {
    slug: 'xinsydney-2br-parking',
    title: '輕屋齡新雪梨兩房車',
    address: '桃園市楊梅區',
    area: '楊梅區',
    price_total: 0,
    area_ping: 0,
    layout: '2房2廳1衛',
    property_type: '電梯大樓',
    age_years: 5,
    floor_info: '中樓層',
    has_parking: true,
    parking_type: '機械',
    orientation: '東',
    features: ['輕屋齡', '新雪梨社區', '近市區'],
    cover_image_url: 'https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800',
    images: [
      'https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800',
    ],
    description: '新雪梨社區，輕屋齡兩房，附機械車位，近市區。',
    highlights: ['輕屋齡', '兩房', '近市區'],
    status: 'available',
    detail_url: '',
  },
];

async function syncListings() {
  const client = await pool.connect();
  try {
    console.log('🚀 開始同步物件資料...\n');

    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    for (const listing of listings) {
      // 檢查是否已存在
      const existing = await client.query(
        'SELECT id FROM junyang.listings WHERE slug = $1',
        [listing.slug]
      );

      if (existing.rows.length > 0) {
        // 更新現有物件
        const query = `
          UPDATE junyang.listings
          SET
            title = $2,
            address = $3,
            area = $4,
            price_total = $5,
            area_ping = $6,
            layout = $7,
            property_type = $8,
            age_years = $9,
            floor_info = $10,
            has_parking = $11,
            parking_type = $12,
            orientation = $13,
            features = $14,
            cover_image_url = $15,
            images = $16,
            description = $17,
            highlights = $18,
            status = $19,
            detail_url = NULLIF(TRIM($20), ''),
            updated_at = NOW()
          WHERE slug = $1
          RETURNING id, title
        `;
        const values = [
          listing.slug,
          listing.title,
          listing.address,
          listing.area,
          listing.price_total,
          listing.area_ping,
          listing.layout,
          listing.property_type,
          listing.age_years,
          listing.floor_info,
          listing.has_parking,
          listing.parking_type || null,
          listing.orientation,
          listing.features,
          listing.cover_image_url,
          listing.images,
          listing.description,
          listing.highlights,
          listing.status,
          (listing.detail_url || '').trim(),
        ];
        const result = await client.query(query, values);
        console.log(`✅ 更新: ${result.rows[0].title}`);
        updated++;
      } else {
        // 如果價格或坪數為 0，跳過插入
        if (listing.price_total === 0 || listing.area_ping === 0) {
          console.log(`⏭️  跳過 (待填入資料): ${listing.title}`);
          skipped++;
          continue;
        }

        // 插入新物件
        const query = `
          INSERT INTO junyang.listings (
            slug, title, address, area, price_total, area_ping,
            layout, property_type, age_years, floor_info,
            has_parking, parking_type, orientation, features,
            cover_image_url, images, description, highlights,
            status, detail_url, views, favorites
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
            $11, $12, $13, $14, $15, $16, $17, $18, $19,
            NULLIF(TRIM($20), ''), 0, 0
          )
          RETURNING id, title
        `;
        const values = [
          listing.slug,
          listing.title,
          listing.address,
          listing.area,
          listing.price_total,
          listing.area_ping,
          listing.layout,
          listing.property_type,
          listing.age_years,
          listing.floor_info,
          listing.has_parking,
          listing.parking_type || null,
          listing.orientation,
          listing.features,
          listing.cover_image_url,
          listing.images,
          listing.description,
          listing.highlights,
          listing.status,
          (listing.detail_url || '').trim(),
        ];
        const result = await client.query(query, values);
        console.log(`✅ 新增: ${result.rows[0].title}`);
        inserted++;
      }
    }

    console.log(`\n📊 同步完成:`);
    console.log(`   ✅ 新增: ${inserted} 筆`);
    console.log(`   🔄 更新: ${updated} 筆`);
    console.log(`   ⏭️  跳過: ${skipped} 筆 (待填入價格/坪數資料)`);

    if (skipped > 0) {
      console.log(`\n💡 提示: 請在腳本中填入完整的價格 (price_total) 和坪數 (area_ping) 後重新執行`);
    }
  } catch (error) {
    console.error('❌ 同步失敗:', error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// 執行同步
syncListings().catch(console.error);
