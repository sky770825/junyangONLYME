import { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Car, MapPin, Search, Filter, X } from 'lucide-react';
import { useListings, listingFilters } from '@/hooks/useJunyangData';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { cn } from '@/lib/utils';
import { getListingImageUrl } from '@/lib/api';

const ListingsPage = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { data: listings = [], isLoading } = useListings();
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    area: '',
    priceRange: '',
    layout: '',
    type: '',
    parking: '',
  });

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      area: '',
      priceRange: '',
      layout: '',
      type: '',
      parking: '',
    });
    setSearchQuery('');
  };

  const filteredListings = (isLoading ? [] : listings).filter(listing => {
    if (searchQuery && !listing.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (filters.area && listing.area !== filters.area) return false;
    if (filters.type && listing.property_type !== filters.type) return false;
    if (filters.parking === '有車位' && !listing.has_parking) return false;
    if (filters.parking === '無車位' && listing.has_parking) return false;
    return true;
  });

  return (
    <Layout>
      {/* Hero - 手機縮小 padding 與字級 */}
      <section className="pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-14 lg:pb-16 bg-gradient-to-b from-card to-background overflow-x-hidden">
        <div className="container mx-auto px-4 max-w-6xl text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6">
            <span className="text-gradient">精選物件</span>
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto px-1">
            楊梅・埔心精選優質房源，找到你的理想家
          </p>
        </div>
      </section>

      {/* Listings - 防跑版 + 手機單欄 */}
      <section ref={ref} className="py-8 sm:py-12 bg-background overflow-x-hidden">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Search & Filter Bar - 手機觸控友善 */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜尋物件名稱..."
                className="w-full pl-10 sm:pl-12 pr-4 py-3 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-base"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                'flex items-center justify-center gap-2 px-5 py-3 rounded-xl transition-all min-h-[48px] sm:min-h-0 touch-manipulation',
                showFilters 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              )}
            >
              <Filter className="w-5 h-5 shrink-0" />
              篩選
            </button>
          </div>

          {/* Filters Panel - 手機 2 欄、不擠 */}
          {showFilters && (
            <div className="glass-card p-4 sm:p-6 mb-6 sm:mb-8 animate-fade-in">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-foreground text-sm sm:text-base">篩選條件</h3>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 touch-manipulation"
                >
                  <X className="w-4 h-4 shrink-0" />
                  清除全部
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                <select
                  value={filters.area}
                  onChange={(e) => handleFilterChange('area', e.target.value)}
                  className="w-full min-w-0 px-3 sm:px-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm sm:text-base"
                >
                  <option value="">區域</option>
                  {listingFilters.areas.map(area => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
                <select
                  value={filters.priceRange}
                  onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                  className="w-full min-w-0 px-3 sm:px-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm sm:text-base"
                >
                  <option value="">總價</option>
                  {listingFilters.priceRanges.map(range => (
                    <option key={range} value={range}>{range}</option>
                  ))}
                </select>
                <select
                  value={filters.layout}
                  onChange={(e) => handleFilterChange('layout', e.target.value)}
                  className="w-full min-w-0 px-3 sm:px-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm sm:text-base"
                >
                  <option value="">格局</option>
                  {listingFilters.layouts.map(layout => (
                    <option key={layout} value={layout}>{layout}</option>
                  ))}
                </select>
                <select
                  value={filters.type}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                  className="w-full min-w-0 px-3 sm:px-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm sm:text-base"
                >
                  <option value="">型態</option>
                  {listingFilters.types.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <select
                  value={filters.parking}
                  onChange={(e) => handleFilterChange('parking', e.target.value)}
                  className="w-full min-w-0 px-3 sm:px-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm sm:text-base"
                >
                  <option value="">車位</option>
                  {listingFilters.parking.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Results Count */}
          <p className="text-muted-foreground mb-4 sm:mb-6 text-sm sm:text-base">
            共 {filteredListings.length} 筆物件
          </p>

          {/* Listings Grid：一律導向外部連結（開新分頁），有 detail_url 用該網址，否則用前綴 + slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
            {filteredListings.map((listing, index) => {
              const base = import.meta.env.VITE_LISTING_EXTERNAL_BASE as string | undefined;
              const externalHref = (listing as { detail_url?: string | null }).detail_url?.trim() || (base ? base + encodeURIComponent(listing.slug) : null);
              const cardClass = cn(
                'group glass-card overflow-hidden card-hover transition-all duration-700 min-w-0 block cursor-pointer h-full flex flex-col',
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              );
              const cardContent = (
                <>
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    <img
                      src={getListingImageUrl(listing.thumbnail_url || listing.images?.[0] || (listing as { thumbnail?: string }).thumbnail)}
                      alt={listing.title}
                      className="w-full h-full object-cover card-image transition-transform duration-500 max-w-full"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const el = e.currentTarget;
                        if (el.src !== '/placeholder.svg') el.src = '/placeholder.svg';
                      }}
                    />
                  <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg bg-primary text-primary-foreground font-bold text-sm sm:text-base">
                    {listing.price} 萬
                  </div>
                  {listing.highlight && (
                    <div className="absolute top-2 right-2 sm:top-3 sm:right-3 px-2 py-0.5 sm:px-2 sm:py-1 rounded-lg bg-black/60 text-white text-xs truncate max-w-[50%]">
                      {listing.highlight}
                    </div>
                  )}
                </div>

                {/* 整張卡片為同一連結，點名稱或任意處皆導向外部／站內詳情 */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-base sm:text-lg text-foreground mb-2 sm:mb-3 group-hover:text-primary transition-colors line-clamp-2">
                    {listing.title}
                  </h3>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                    <span>{listing.size} 坪</span>
                    <span>{listing.layout}</span>
                    <span className="truncate">{listing.property_type || (listing as { type?: string }).type}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1 text-muted-foreground min-w-0">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{listing.area}</span>
                    </span>
                    {(listing.has_parking ?? (listing as { parking?: boolean }).parking) && (
                      <span className="flex items-center gap-1 text-primary shrink-0">
                        <Car className="w-3 h-3" />
                        有車位
                      </span>
                    )}
                  </div>
                </div>
                </>
              );
              if (externalHref) {
                return (
                  <a
                    key={listing.id}
                    href={externalHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cardClass}
                    style={{ transitionDelay: `${index * 0.05}s` }}
                  >
                    {cardContent}
                  </a>
                );
              }
              return (
                <Link
                  key={listing.id}
                  to={`/listings/${listing.slug}`}
                  className={cardClass}
                  style={{ transitionDelay: `${index * 0.05}s` }}
                >
                  {cardContent}
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ListingsPage;
