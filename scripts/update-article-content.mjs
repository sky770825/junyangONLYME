#!/usr/bin/env node
/**
 * 更新 junyang 文章內容（2025 年最新資訊 + 可點選圖片）
 * 執行: DATABASE_URL="postgresql://..." node scripts/update-article-content.mjs
 */
import 'dotenv/config';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('請設定 DATABASE_URL');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString });
const q = (sql, params) => pool.query(sql, params);

// Unsplash 房產相關圖片（縮圖 w=600，原圖可點選）
const IMG = {
  tax: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600',      // 計算/稅務
  taxFull: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200',
  loan: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600',     // 房貸/首購
  loanFull: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200',
  transfer: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600', // 過戶/房屋
  transferFull: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200',
  yangmei: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600',  // 楊梅/透天
  yangmeiFull: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200',
  saving: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600',   // 節稅/文件
  savingFull: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200',
  mortgage: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600', // 房貸/金融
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
    slug: 'house-land-tax-2024',
    title: '2025房地合一稅完整攻略｜自用住宅如何省稅？',
    excerpt: '房地合一稅2.0自用住宅享400萬以下免稅、超過部分10%優惠稅率。2025年重購退稅可於2年內先買後賣或先賣後買，換屋族必看。',
    cover_image_url: IMG.tax,
    content: `${imgBlock(IMG.tax, IMG.taxFull, '房地合一稅務規劃示意')}

<h2>基本概念</h2>
<p>房地合一稅是針對房地交易<strong>獲利</strong>課徵的所得稅，非交易金額稅。現行制度為2021年7月1日起實施的「房地合一稅2.0」。</p>

<h2>自用住宅優惠條件（2025年）</h2>
<ul>
<li>納稅義務人、配偶或未成年子女於該屋設有戶籍</li>
<li>持有並居住連續滿6年，期間未曾出租、營業或執行業務使用</li>
<li>同一家庭成員於交易前6年內未曾適用過本優惠</li>
</ul>

<h2>自用住宅稅率優惠</h2>
<p>符合條件者享受：<strong>課稅所得400萬元以下免稅</strong>，超過400萬元部分適用10%優惠稅率。例：交易所得600萬，應納稅額為(600萬-400萬)×10%=20萬元。</p>

<h2>持有期間稅率表（非自住）</h2>
<ul>
<li>2年內：45%</li>
<li>超過2年至5年內：35%</li>
<li>超過5年至10年內：20%</li>
<li>超過10年：15%</li>
</ul>

<h2>重購自住退稅</h2>
<p>換屋族出售自住房地並於<strong>2年內</strong>購置新自住房地，兩者皆符合自住規定，可申請退還或抵減已繳房地合一稅。先買後賣、先賣後買皆適用。退稅後5年內須持續自住設籍。</p>

<h2>節稅關鍵</h2>
<p>保留完整憑證以扣除：取得成本（契稅、印花稅、代書費、仲介費）、改良修繕費、交易移轉費。未能提示證明者，稽徵機關可按成交價3%核定，上限30萬元。</p>`,
  },
  {
    slug: 'new-youth-loan-guide',
    title: '新青安貸款全攻略｜2025首購族必看的優惠條件',
    excerpt: '2025年新青安最高1,000萬、最長40年、利率1.775%起。三種計息方式可選，實施至2026年7月31日。購屋過戶後6個月內向八大公股行庫申請。',
    cover_image_url: IMG.loan,
    content: `${imgBlock(IMG.loan, IMG.loanFull, '新青安貸款首購示意')}

<h2>申請資格（2025年）</h2>
<ul>
<li>年滿18歲的中華民國國民，無最高年齡限制</li>
<li>本人、配偶及未成年子女名下均無自有住宅</li>
<li>終身限貸一次，貸款用途須為自住</li>
<li>共有房屋面積小於40平方公尺可視為無自有住宅</li>
</ul>

<h2>貸款額度與年限</h2>
<p><strong>最高1,000萬元</strong>、最長<strong>40年</strong>還款期、寬限期最長<strong>5年</strong>。貸款成數最高8成。</p>

<h2>利率方案（三選一，選定後不可變更）</h2>
<ul>
<li><strong>一段式機動：</strong>1.775%</li>
<li><strong>二段式機動：</strong>前2年1.565%、第3年起1.865%</li>
<li><strong>混合式固定：</strong>第1年1.745%、第2年1.845%、第3年起1.865%</li>
</ul>
<p>政府補貼1.5碼、公股銀行減半碼，共優惠2碼。實施至<strong>2026年7月31日</strong>。</p>

<h2>承辦銀行</h2>
<p>臺灣銀行、土地銀行、合作金庫、第一銀行、華南銀行、彰化銀行、兆豐銀行、台灣中小企銀等8家公股行庫。</p>

<h2>申請時程</h2>
<p>購屋過戶日起<strong>6個月內</strong>向公股銀行申請。不適用預售屋；須為買賣取得。</p>`,
  },
  {
    slug: 'transfer-costs-guide',
    title: '房屋過戶費用試算｜2025買賣雙方各要付多少？',
    excerpt: '買房除了頭期款，還有契稅、印花稅、代書費、仲介費等。買方負擔契稅6%、印花稅0.1%；賣方負擔土增稅及仲介費3～4%。財政部提供線上試算。',
    cover_image_url: IMG.transfer,
    content: `${imgBlock(IMG.transfer, IMG.transferFull, '房屋過戶流程示意')}

<h2>買方應繳費用</h2>
<ul>
<li><strong>契稅：</strong>買賣契價 × 6%</li>
<li><strong>印花稅：</strong>公契所載價格 × 0.1%</li>
<li><strong>登記規費：</strong>建物核定契價 × 0.1% + 土地申報地價總額 × 0.1%</li>
<li><strong>代書費：</strong>可參照代書收費一覽表</li>
<li><strong>仲介費：</strong>依成交價收取約1%</li>
</ul>

<h2>賣方應繳費用</h2>
<ul>
<li><strong>土地增值稅：</strong>一般稅率20%、30%、40%三級，自用稅率10%</li>
<li><strong>財產交易所得稅：</strong>併入年度所得申報</li>
<li><strong>房屋稅與地價稅：</strong>依交屋日分算</li>
<li><strong>仲介費：</strong>依成交價收取3～4%</li>
</ul>

<h2>辦理程序</h2>
<ol>
<li>索取買賣契約書（地政事務所）</li>
<li>貼印花稅票（郵局或地方稅務局）</li>
<li>申報契稅（地方稅務局，30日內）</li>
<li>辦理移轉登記（地政事務所）</li>
</ol>

<p>財政部稅務入口網提供<a href="https://www.etax.nat.gov.tw" target="_blank" rel="noopener">房地移轉稅務試算專區</a>，可進行買賣案件契稅及相關稅費試算。</p>`,
  },
  {
    slug: 'yangmei-market-2024',
    title: '2025楊梅埔心房市趨勢｜哪些區域最有潛力？',
    excerpt: '2025年楊梅埔心每坪約22～26萬元，2～3房總價700～1000萬。埔心交流道連接國道1號，距龍潭科學園區10分鐘，首購族占52%。',
    cover_image_url: IMG.yangmei,
    content: `${imgBlock(IMG.yangmei, IMG.yangmeiFull, '楊梅埔心住宅示意')}

<h2>房價水平（2025年）</h2>
<p>楊梅埔心是桃園最親民的重劃區，每坪均價約<strong>22～26萬元</strong>，2～3房總價帶約700～1000萬元。2025年第二季楊梅區每坪中位數約22.2萬元。青埔每坪45～60萬、中路38～45萬，埔心房價明顯親民。</p>

<h2>主要優勢</h2>
<ul>
<li><strong>交通便利：</strong>埔心交流道連接國道1號，距楊梅交流道約1分鐘，北上台北約40分鐘、南下新竹約30分鐘</li>
<li><strong>產業支撐：</strong>距龍潭科學園區約10分鐘，科技大廠提供穩定就業與人口移入</li>
<li><strong>生活機能：</strong>愛買商圈、全聯等賣場，學校、醫療機構完整</li>
<li><strong>首購友善：</strong>首購族占買盤52%、首換家庭28%</li>
</ul>

<h2>建商動態</h2>
<p>遠雄、宏普、佳陞、興富發等建商積極推案，主要供應2～3房中小坪數產品。</p>

<h2>未來利基</h2>
<p>捷運綠線延伸案納入討論、台鐵捷運化計畫推動中、青埔與中壢核心外溢效應逐漸擴散。</p>`,
  },
  {
    slug: 'tax-saving-tips',
    title: '2025合法節稅五大技巧｜讓你買賣房屋更划算',
    excerpt: '善用重購退稅、自用住宅優惠、夫妻贈與規劃。重購退稅2年內完成買賣、新舊屋皆須自用；夫妻贈與後出售可依配偶原始取得日計算持有期間。',
    cover_image_url: IMG.saving,
    content: `${imgBlock(IMG.saving, IMG.savingFull, '節稅規劃示意')}

<h2>重購退稅制度</h2>
<p>政府為避免民眾因賣房產生稅負而無法購置新房的優惠制度。</p>

<h3>核心條件</h3>
<ul>
<li><strong>2年期限：</strong>無論先買後賣或先賣後買，都需在2年內完成產權登記移轉</li>
<li><strong>自用住宅：</strong>新舊房屋均須為自用住宅且設有戶籍</li>
<li><strong>5年禁移轉：</strong>退稅後5年內重購房產不得再移轉、出租或變更用途</li>
</ul>

<h3>退稅金額</h3>
<p>房地合一稅：小屋換大屋全額退稅；大屋換小屋依比例退稅。重購退稅無次數限制，符合條件可多次申請。</p>

<h2>夫妻贈與注意</h2>
<p>夫妻間贈與後，受贈人日後出售房產時，以<strong>配偶原始取得日期</strong>計算持有期間。例如配偶因繼承取得的房產，另一方受贈後出售，可依繼承取得日計算，可能享受更優惠稅率。</p>

<h2>稅務規劃建議</h2>
<p>未適用過「一生一次」自用住宅優惠稅率前，可先按一般用地稅率繳納土增稅再申請重購退稅，以保留優惠額度。</p>`,
  },
  {
    slug: 'mortgage-comparison',
    title: '2025房貸利率比較｜各銀行方案優缺點分析',
    excerpt: '2025年新青安1.775%最低，一般購屋貸款最低約2.19%起。匯豐傳統貸款2.19%～3.64%，各銀行條件不同，建議多比較並利用線上試算。',
    cover_image_url: IMG.mortgage,
    content: `${imgBlock(IMG.mortgage, IMG.mortgageFull, '房貸利率比較示意')}

<h2>最新利率水平（2025年）</h2>
<p><strong>政策性優惠：</strong>新青安貸款1.775%起（最低）</p>
<p><strong>一般購屋貸款：</strong>最低約2.19%起，實際依借款人條件、貸款成數、還款期限而定</p>
<p><strong>匯豐銀行：</strong>傳統貸款2.19%～3.64%、智能房貸2.36%～4.12%</p>

<h2>新青安方案</h2>
<p>八大公股行庫承做，實施至2026年7月31日。一段式1.775%、二段式前2年1.565%。</p>

<h2>利率類型說明</h2>
<ul>
<li><strong>機動利率：</strong>跟隨郵局及銀行牌告浮動，目前市場主流</li>
<li><strong>固定利率：</strong>利率不受市場波動影響，手續費和利率通常較高</li>
</ul>

<h2>建議</h2>
<p>比較多家銀行、利用銀行官網房貸試算工具、直接諮詢以取得符合個人條件的最低利率報價。</p>`,
  },
];

async function update() {
  console.log('開始更新文章內容（2025 年最新資訊 + 圖片）...');
  for (const a of articles) {
    await q(`
      UPDATE junyang.articles
      SET title = $2, excerpt = $3, content = $4, cover_image_url = $5
      WHERE slug = $1
    `, [a.slug, a.title, a.excerpt, a.content, a.cover_image_url]);
    console.log(`  ✓ ${a.slug}`);
  }
  console.log('文章內容更新完成。');
  pool.end();
}

update().catch((e) => {
  console.error(e);
  process.exit(1);
});
