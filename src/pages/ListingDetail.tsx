import { useParams, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { ArrowLeft, Car, MapPin, Share2, Heart, MessageCircle, Calculator, ChevronLeft, ChevronRight } from 'lucide-react';
import { useListing } from '@/hooks/useJunyangData';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { getListingImageUrl } from '@/lib/api';

const ListingDetail = () => {
  const { slug } = useParams();
  const { data: listing, isLoading } = useListing(slug);
  const [currentImage, setCurrentImage] = useState(0);

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center text-muted-foreground">載入中...</div>
        </div>
      </Layout>
    );
  }
  if (!listing) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">找不到此物件</h1>
            <Link to="/listings" className="text-primary hover:underline">
              返回物件列表
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const PLACEHOLDER_IMG = '/placeholder.svg';
  const rawImages = listing.images || [listing.thumbnail_url || listing.thumbnail].filter(Boolean);
  const allImages = rawImages.length > 0 ? rawImages.map(getListingImageUrl) : [PLACEHOLDER_IMG];

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setCurrentImage((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  return (
    <Layout>
      {/* Back Link */}
      <div className="pt-20 sm:pt-24 pb-4 bg-background">
        <div className="container mx-auto px-4 max-w-7xl">
          <Link 
            to="/listings" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm sm:text-base"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            返回物件列表
          </Link>
        </div>
      </div>

      {/* Main Content - 防跑版：overflow-x-hidden + 容器 max-width */}
      <section className="py-6 sm:py-8 bg-background overflow-x-hidden">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Image Gallery - 手機版限制主圖高度，避免過大 */}
            <div className="space-y-3 sm:space-y-4 min-w-0">
              {/* Main Image: 手機 max-h 限制視覺，桌面保持 4:3 */}
              <div className="relative aspect-[4/3] max-h-[min(60vh,320px)] sm:max-h-none w-full max-w-full rounded-xl sm:rounded-2xl overflow-hidden glass-card bg-secondary">
                <img
                  src={allImages[currentImage] || PLACEHOLDER_IMG}
                  alt={listing.title}
                  className="w-full h-full object-cover max-w-full"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const el = e.currentTarget;
                    if (el.src !== PLACEHOLDER_IMG) el.src = PLACEHOLDER_IMG;
                  }}
                />
                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/20 transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/20 transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                      {allImages.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImage(idx)}
                          className={cn(
                            'w-2 h-2 rounded-full transition-all',
                            currentImage === idx ? 'bg-primary w-6' : 'bg-white/50'
                          )}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnail Strip - 橫向捲動不撐開頁面 */}
              {allImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto overflow-y-hidden pb-2 -mx-1 px-1">
                  {allImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentImage(idx)}
                      className={cn(
                        'flex-none w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 transition-all shrink-0',
                        currentImage === idx ? 'border-primary' : 'border-transparent opacity-60 hover:opacity-100'
                      )}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const el = e.currentTarget;
                          if (el.src !== PLACEHOLDER_IMG) el.src = PLACEHOLDER_IMG;
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details - min-w-0 防文字/按鈕撐破 */}
            <div className="space-y-4 sm:space-y-6 min-w-0">
              {/* Title & Price - 手機字級縮小防溢出 */}
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground leading-tight break-words">
                    {listing.title}
                  </h1>
                  <div className="flex gap-1.5 shrink-0">
                    <button type="button" className="p-2.5 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors touch-manipulation" aria-label="分享">
                      <Share2 className="w-5 h-5" />
                    </button>
                    <button type="button" className="p-2.5 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors touch-manipulation" aria-label="收藏">
                      <Heart className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gradient">
                  {listing.price} 萬
                </div>
              </div>

              {/* Quick Info - 手機 2 欄已夠 */}
              <div className="glass-card p-4 sm:p-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-primary">{listing.size}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">坪</div>
                </div>
                <div className="text-center">
                  <div className="text-base sm:text-lg font-bold text-foreground truncate" title={listing.layout}>{listing.layout}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">格局</div>
                </div>
                <div className="text-center">
                  <div className="text-base sm:text-lg font-bold text-foreground truncate" title={String(listing.property_type || listing.type)}>{listing.property_type || listing.type}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">型態</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    {(listing.has_parking ?? listing.parking) ? (
                      <Car className="w-5 h-5 text-primary" />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">車位</div>
                </div>
              </div>

              {/* Location */}
              <div className="glass-card p-4 sm:p-6">
                <h3 className="font-bold text-foreground mb-3 sm:mb-4 text-sm sm:text-base">位置資訊</h3>
                <div className="flex items-center gap-2 text-muted-foreground text-sm sm:text-base">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
                  <span className="break-words">{listing.area}</span>
                </div>
                <div className="mt-3 sm:mt-4 aspect-video max-h-40 sm:max-h-none rounded-lg bg-secondary flex items-center justify-center text-muted-foreground text-sm">
                  （地圖預留位置）
                </div>
              </div>

              {/* Highlight */}
              <div className="glass-card p-4 sm:p-6">
                <h3 className="font-bold text-foreground mb-3 sm:mb-4 text-sm sm:text-base">物件亮點</h3>
                <div className="inline-flex px-3 py-2 rounded-full bg-primary/10 text-primary font-medium text-sm sm:text-base break-words max-w-full">
                  {listing.highlight}
                </div>
              </div>

              {/* CTA - 手機全寬、觸控友善 min-h */}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <a
                  href="https://lin.ee/gINspHT"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary flex-1 flex items-center justify-center gap-2 py-3.5 sm:py-4 min-h-[48px] rounded-xl text-sm sm:text-base"
                >
                  <MessageCircle className="w-5 h-5 shrink-0" />
                  LINE 諮詢此物件
                </a>
                <Link
                  to="/contact#valuation"
                  className="btn-secondary flex-1 flex items-center justify-center gap-2 py-3.5 sm:py-4 min-h-[48px] rounded-xl text-sm sm:text-base"
                >
                  <Calculator className="w-5 h-5 shrink-0" />
                  預約看房
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ListingDetail;
