import { Link } from 'react-router-dom';
import { ArrowRight, Car, MapPin } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { useListings } from '@/hooks/useJunyangData';
import { useSiteSection } from '@/hooks/useSiteSection';
import { cn } from '@/lib/utils';
import { getListingImageUrl } from '@/lib/api';

type ListingItem = {
  id: string;
  slug: string;
  title: string;
  price?: number;
  size?: number;
  layout?: string;
  type?: string;
  property_type?: string;
  area?: string;
  parking?: boolean;
  highlight?: string;
  thumbnail_url?: string;
  thumbnail?: string;
  images?: string[];
  /** 有值時點擊開新分頁前往外部房屋頁（如 flyjung）；無值則站內詳情頁 */
  detail_url?: string | null;
};

const ListingsPreview = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { data: listings = [], isLoading } = useListings();
  const { data: section } = useSiteSection('home', 'listings_preview');

  const title = section?.title ?? '精選物件';
  const subtitle = section?.subtitle ?? '楊梅・埔心精選優質房源，等你來看';
  const ctaText = section?.cta_text ?? '查看全部物件';
  const ctaLink = section?.cta_link ?? '/listings';
  const featuredSlugs = (section?.data as { featured_listing_slugs?: string[] } | null)?.featured_listing_slugs;

  const featuredListings: ListingItem[] = (() => {
    if (isLoading) return [];
    const list = listings as ListingItem[];
    if (Array.isArray(featuredSlugs) && featuredSlugs.length > 0) {
      const bySlug = new Map(list.map(l => [l.slug, l]));
      return featuredSlugs
        .map(slug => bySlug.get(slug))
        .filter((l): l is ListingItem => !!l);
    }
    return list.slice(0, 6);
  })();

  return (
    <section ref={ref} className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className={cn(
          'flex flex-col md:flex-row md:items-end justify-between mb-12 transition-all duration-700',
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        )}>
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="text-gradient">{title}</span>
            </h2>
            <p className="text-muted-foreground">
              {subtitle}
            </p>
          </div>
          <Link 
            to={ctaLink} 
            className="mt-4 md:mt-0 flex items-center text-primary hover:underline"
          >
            {ctaText}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>

        {/* Listing Cards：一律導向外部連結（開新分頁），有 detail_url 用該網址，否則用前綴 + slug */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredListings.map((listing, index) => {
            const base = import.meta.env.VITE_LISTING_EXTERNAL_BASE as string | undefined;
            const externalHref = listing.detail_url?.trim() || (base ? base + encodeURIComponent(listing.slug) : null);
            const cardClass = cn(
              'group glass-card overflow-hidden card-hover transition-all duration-700 block cursor-pointer h-full flex flex-col',
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            );
            const cardContent = (
              <>
              {/* Image */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                src={getListingImageUrl(listing.thumbnail_url || listing.images?.[0] || listing.thumbnail)}
                alt={listing.title}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const el = e.currentTarget;
                  if (el.src !== '/placeholder.svg') el.src = '/placeholder.svg';
                }}
                  className="w-full h-full object-cover card-image transition-transform duration-500"
                />
                {/* Price Badge */}
                {listing.price != null && (
                  <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground font-bold">
                    {listing.price} 萬
                  </div>
                )}
                {listing.highlight && (
                  <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-black/60 text-white text-xs">
                    {listing.highlight}
                  </div>
                )}
              </div>

              {/* Content - 整張卡片為同一連結，點名稱或任意處皆導向外部／站內詳情 */}
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-bold text-lg text-foreground mb-3 group-hover:text-primary transition-colors">
                  {listing.title}
                </h3>

                {/* Meta Info */}
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground mb-4">
                  {listing.size != null && <span>{listing.size} 坪</span>}
                  {listing.layout && <span>{listing.layout}</span>}
                  <span>{listing.type ?? listing.property_type ?? ''}</span>
                </div>

                {/* Tags */}
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="w-3 h-3" />
                    {listing.area}
                  </span>
                  {(listing.parking ?? (listing as { has_parking?: boolean }).has_parking) && (
                    <span className="flex items-center gap-1 text-primary">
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
                  style={{ transitionDelay: `${0.1 + index * 0.05}s` }}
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
                style={{ transitionDelay: `${0.1 + index * 0.05}s` }}
              >
                {cardContent}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ListingsPreview;
