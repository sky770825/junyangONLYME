#!/usr/bin/env node
/**
 * 新增 2025～2026 年房產知識文章（6 篇常用實用文）
 * 執行: DATABASE_URL="postgresql://..." node scripts/seed-articles-2025-2026.mjs
 */
import 'dotenv/config';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('❌ 請在 .env 設定 DATABASE_URL');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString });
const q = (sql, params) => pool.query(sql, params);

const IMG = {
  tax: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600',
  taxFull: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200',
  loan: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600',
  loanFull: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200',
  transfer: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600',
  transferFull: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200',
  yangmei: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600',
  yangmeiFull: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200',
  saving: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600',
  savingFull: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200',
  mortgage: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600',
  mortgageFull: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=1200',
};

const imgBlock = (thumb, full, alt) =>
  `<figure class="article-figure">
    <a href="${full}" target="_blank" rel="noopener noreferrer" class="article-figure-link">
      <img src="${thumb}" alt="${alt}" loading="lazy" />
    </a>
    <figcaption>點擊圖片可放大查看</figcaption>
  </figure>`;

const articles = [
  {
    slug: 'house-land-tax-2025',
    title: '2025～2026 房地合一稅完整攻略｜自用住宅如何省稅？',
    excerpt: '房地合一稅 2.0 自用住宅享 400 萬以下免稅、超過部分 10% 優惠稅率。重購退稅可於 2 年內先買後賣或先賣後買，換屋族必看。',
    category: '房地合一稅',
    read_time: 8,
    cover_image_url: IMG.tax,
    content: `${imgBlock(IMG.tax, IMG.taxFull, '房地合一稅務規劃示意')}
<h2>基本概念</h2>
<p>房地合一稅是針對房地交易<strong>獲利</strong>課徵的所得稅，非交易金額稅。現行制度為 2021 年 7 月 1 日起實施的「房地合一稅 2.0」。</p>
<h2>自用住宅優惠條件</h2>
<ul>
<li>納稅義務人、配偶或未成年子女於該屋設有戶籍</li>
<li>持有並居住連續滿 6 年，期間未曾出租、營業或執行業務使用</li>
<li>同一家庭成員於交易前 6 年內未曾適用過本優惠</li>
</ul>
<h2>自用住宅稅率優惠</h2>
<p>符合條件者：<strong>課稅所得 400 萬元以下免稅</strong>，超過 400 萬元部分適用 10% 優惠稅率。例：交易所得 600 萬，應納稅額為 (600 萬－400 萬) × 10% ＝ 20 萬元。</p>
<h2>持有期間稅率表（非自住）</h2>
<ul>
<li>2 年內：45%</li>
<li>超過 2 年至 5 年內：35%</li>
<li>超過 5 年至 10 年內：20%</li>
<li>超過 10 年：15%</li>
</ul>
<h2>重購自住退稅</h2>
<p>換屋族出售自住房地並於<strong>2 年內</strong>購置新自住房地，可申請退還或抵減已繳房地合一稅。先買後賣、先賣後買皆適用。退稅後 5 年內須持續自住設籍。</p>
<h2>節稅關鍵</h2>
<p>保留完整憑證以扣除：取得成本（契稅、印花稅、代書費、仲介費）、改良修繕費、交易移轉費。未能提示證明者，稽徵機關可按成交價 3% 核定，上限 30 萬元。</p>`,
  },
  {
    slug: 'new-youth-loan-2025',
    title: '新青安貸款全攻略｜2025～2026 首購族必看的優惠條件',
    excerpt: '新青安最高 1,000 萬、最長 40 年、利率 1.775% 起。三種計息方式可選，實施至 2026 年 7 月 31 日。購屋過戶後 6 個月內向八大公股行庫申請。',
    category: '新青安',
    read_time: 6,
    cover_image_url: IMG.loan,
    content: `${imgBlock(IMG.loan, IMG.loanFull, '新青安貸款首購示意')}
<h2>申請資格</h2>
<ul>
<li>年滿 18 歲的中華民國國民，無最高年齡限制</li>
<li>本人、配偶及未成年子女名下均無自有住宅</li>
<li>終身限貸一次，貸款用途須為自住</li>
<li>共有房屋面積小於 40 平方公尺可視為無自有住宅</li>
</ul>
<h2>貸款額度與年限</h2>
<p><strong>最高 1,000 萬元</strong>、最長<strong>40 年</strong>還款期、寬限期最長<strong>5 年</strong>。貸款成數最高 8 成。</p>
<h2>利率方案（三選一，選定後不可變更）</h2>
<ul>
<li><strong>一段式機動：</strong>1.775%</li>
<li><strong>二段式機動：</strong>前 2 年 1.565%、第 3 年起 1.865%</li>
<li><strong>混合式固定：</strong>第 1 年 1.745%、第 2 年 1.845%、第 3 年起 1.865%</li>
</ul>
<p>政府補貼 1.5 碼、公股銀行減半碼。實施至<strong>2026 年 7 月 31 日</strong>。</p>
<h2>承辦銀行</h2>
<p>臺灣銀行、土地銀行、合作金庫、第一銀行、華南銀行、彰化銀行、兆豐銀行、台灣中小企銀等 8 家公股行庫。</p>
<h2>申請時程</h2>
<p>購屋過戶日起<strong>6 個月內</strong>向公股銀行申請。須為買賣取得，不適用預售屋。</p>`,
  },
  {
    slug: 'transfer-costs-2025',
    title: '房屋過戶費用試算｜買賣雙方各要付多少？',
    excerpt: '買房除了頭期款，還有契稅、印花稅、代書費、仲介費等。買方負擔契稅 6%、印花稅 0.1%；賣方負擔土增稅及仲介費 3～4%。財政部提供線上試算。',
    category: '過戶費用',
    read_time: 5,
    cover_image_url: IMG.transfer,
    content: `${imgBlock(IMG.transfer, IMG.transferFull, '房屋過戶流程示意')}
<h2>買方應繳費用</h2>
<ul>
<li><strong>契稅：</strong>買賣契價 × 6%</li>
<li><strong>印花稅：</strong>公契所載價格 × 0.1%</li>
<li><strong>登記規費：</strong>建物核定契價 × 0.1% ＋ 土地申報地價總額 × 0.1%</li>
<li><strong>代書費：</strong>依案況約 2～5 萬元</li>
<li><strong>仲介費：</strong>依成交價收取約 1%</li>
</ul>
<h2>賣方應繳費用</h2>
<ul>
<li><strong>土地增值稅：</strong>一般稅率 20%、30%、40% 三級；自用優惠稅率 10%</li>
<li><strong>房地合一稅：</strong>依持有期間及獲利課徵</li>
<li><strong>房屋稅與地價稅：</strong>依交屋日分算</li>
<li><strong>仲介費：</strong>依成交價收取 3～4%</li>
</ul>
<h2>辦理程序</h2>
<ol>
<li>簽訂買賣契約、索取公契</li>
<li>申報契稅（地方稅務局，30 日內）</li>
<li>繳納印花稅、契稅、土增稅</li>
<li>辦理移轉登記（地政事務所）</li>
</ol>
<p>財政部稅務入口網提供<a href="https://www.etax.nat.gov.tw" target="_blank" rel="noopener">房地移轉稅務試算</a>，可進行買賣案件契稅及相關稅費試算。</p>`,
  },
  {
    slug: 'yangmei-puxin-market-2025',
    title: '2025～2026 楊梅埔心房市趨勢｜哪些區域最有潛力？',
    excerpt: '楊梅埔心每坪約 22～26 萬元，2～3 房總價 700～1000 萬。埔心交流道連接國道 1 號，距龍潭科學園區 10 分鐘，首購族占 52%。',
    category: '市場分析',
    read_time: 7,
    cover_image_url: IMG.yangmei,
    content: `${imgBlock(IMG.yangmei, IMG.yangmeiFull, '楊梅埔心住宅示意')}
<h2>房價水平</h2>
<p>楊梅埔心是桃園最親民的重劃區之一，每坪均價約<strong>22～26 萬元</strong>，2～3 房總價帶約 700～1000 萬元。</p>
<h2>主要優勢</h2>
<ul>
<li><strong>交通便利：</strong>埔心交流道連接國道 1 號，北上台北約 40 分鐘、南下新竹約 30 分鐘</li>
<li><strong>產業支撐：</strong>距龍潭科學園區約 10 分鐘，科技大廠提供穩定就業與人口移入</li>
<li><strong>生活機能：</strong>愛買商圈、全聯等賣場，學校、醫療機構完整</li>
<li><strong>首購友善：</strong>首購族占買盤約五成，適合預算有限的小家庭</li>
</ul>
<h2>建議關注區域</h2>
<p>埔心交流道周邊、楊梅市中心、富岡一帶，皆是自住與長期持有的熱門選擇。</p>
<h2>未來利基</h2>
<p>捷運綠線延伸納入討論、台鐵捷運化推動中，青埔與中壢外溢效應逐漸擴散至楊梅埔心。</p>`,
  },
  {
    slug: 'tax-saving-tips-2025',
    title: '2025～2026 合法節稅五大技巧｜買賣房屋更划算',
    excerpt: '善用重購退稅、自用住宅優惠、夫妻贈與規劃。重購退稅 2 年內完成買賣、新舊屋皆須自用；夫妻贈與後出售可依配偶原始取得日計算持有期間。',
    category: '節稅',
    read_time: 7,
    cover_image_url: IMG.saving,
    content: `${imgBlock(IMG.saving, IMG.savingFull, '節稅規劃示意')}
<h2>一、重購退稅</h2>
<p>出售自住房屋後 2 年內購入新自住房屋，可申請退還或抵減已繳房地合一稅。先買後賣、先賣後買皆適用。退稅後 5 年內不得再移轉、出租或變更用途。</p>
<h2>二、自用住宅優惠</h2>
<p>符合設籍居住滿 6 年、未曾出租營業等條件，可享課稅所得 400 萬以下免稅、超過部分 10% 優惠稅率。</p>
<h2>三、土增稅一生一次 / 一生一屋</h2>
<p>自用住宅用地優惠稅率 10%，一生一次額度 400 萬元、一生一屋無上限。可依家庭成員規劃使用時機。</p>
<h2>四、夫妻贈與規劃</h2>
<p>夫妻間贈與後，受贈人出售時以<strong>配偶原始取得日期</strong>計算持有期間。若配偶因繼承取得，可依繼承取得日計算，有機會享受較低稅率。</p>
<h2>五、成本費用保留</h2>
<p>取得成本、修繕費、仲介費、代書費等皆可扣除。未能提示證明者，稽徵機關可按成交價 3% 核定（上限 30 萬），建議妥善保留單據。</p>`,
  },
  {
    slug: 'mortgage-comparison-2025',
    title: '2025～2026 房貸利率比較｜各銀行方案優缺點分析',
    excerpt: '新青安 1.775% 最低，一般購屋貸款最低約 2.19% 起。一段式、二段式、混合式各有優缺，建議多比較並利用線上試算評估月付金。',
    category: '貸款',
    read_time: 6,
    cover_image_url: IMG.mortgage,
    content: `${imgBlock(IMG.mortgage, IMG.mortgageFull, '房貸利率比較示意')}
<h2>利率水平概覽</h2>
<p><strong>政策性優惠：</strong>新青安貸款 1.775% 起（八大公股，至 2026 年 7 月）</p>
<p><strong>一般購屋貸款：</strong>最低約 2.19% 起，實際依借款人條件、貸款成數、還款期限而定</p>
<h2>新青安三種計息方式</h2>
<ul>
<li><strong>一段式機動：</strong>1.775%，簡單穩定</li>
<li><strong>二段式機動：</strong>前 2 年 1.565%、第 3 年起 1.865%，前期負擔較輕</li>
<li><strong>混合式固定：</strong>第 1～2 年固定利率，第 3 年起機動，鎖利兼顧彈性</li>
</ul>
<h2>利率類型說明</h2>
<ul>
<li><strong>機動利率：</strong>跟隨央行及銀行牌告浮動，目前市場主流</li>
<li><strong>固定利率：</strong>鎖定利率不受市場波動影響，手續費和利率通常較高</li>
</ul>
<h2>選擇建議</h2>
<p>比較多家銀行、利用官網房貸試算工具評估月付金、提前還款規定及違約金。首購族若符合資格，優先考慮新青安。</p>`,
  },
];

async function seed() {
  console.log('開始新增 2025～2026 年房產知識文章（6 篇）...\n');
  for (const a of articles) {
    await q(`
      INSERT INTO junyang.articles (slug, title, excerpt, content, cover_image_url, category, read_time, status, published_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'published', now())
      ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title,
        excerpt = EXCLUDED.excerpt,
        content = EXCLUDED.content,
        cover_image_url = EXCLUDED.cover_image_url,
        category = EXCLUDED.category,
        read_time = EXCLUDED.read_time,
        status = 'published',
        published_at = now(),
        updated_at = now()
    `, [a.slug, a.title, a.excerpt, a.content, a.cover_image_url, a.category, a.read_time]);
    console.log(`  ✓ ${a.title}`);
  }
  console.log('\n✅ 6 篇房產知識文章已新增／更新完成。');
  pool.end();
}

seed().catch((e) => {
  console.error('❌', e.message || e);
  process.exit(1);
});
