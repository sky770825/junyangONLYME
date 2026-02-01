/**
 * junyang API 資料 hooks
 * 使用 React Query 從 junyang 資料庫取得資料
 */
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const workCategories = ['全部', '帶看', '成交', '知識', '生活'];
export const articleCategories = ['房地合一稅', '新青安', '貸款', '過戶費用', '節稅', '市場分析'];
export const listingFilters = {
  areas: ['楊梅區', '埔心', '高鐵特區'],
  priceRanges: ['500萬以下', '500-1000萬', '1000-2000萬', '2000萬以上'],
  layouts: ['1房', '2房', '3房', '4房以上'],
  types: ['電梯大樓', '透天別墅', '透天厝', '公寓'],
  parking: ['有車位', '無車位'],
};
export const navLinks = [
  { href: '/services', label: '行銷服務' },
  { href: '/works', label: '影音作品' },
  { href: '/listings', label: '精選物件' },
  { href: '/articles', label: '房產知識' },
  { href: '/about', label: '關於我' },
  { href: '/contact', label: '聯絡諮詢' },
];

export function useMetrics() {
  return useQuery({
    queryKey: ['junyang', 'metrics'],
    queryFn: api.getMetrics,
    staleTime: 60000,
  });
}

export function useServices() {
  return useQuery({
    queryKey: ['junyang', 'services'],
    queryFn: async () => {
      const data = await api.getServices();
      return data.map((s: any) => ({
        ...s,
        features: Array.isArray(s.features) ? s.features : (s.features ? Object.values(s.features) : []),
      }));
    },
    staleTime: 60000,
  });
}

export function useWorks() {
  return useQuery({
    queryKey: ['junyang', 'works'],
    queryFn: api.getWorks,
    staleTime: 60000,
  });
}

export function useWork(slug: string | undefined) {
  return useQuery({
    queryKey: ['junyang', 'work', slug],
    queryFn: () => api.getWork(slug!),
    enabled: !!slug,
  });
}

export function useListings() {
  return useQuery({
    queryKey: ['junyang', 'listings'],
    queryFn: api.getListings,
    staleTime: 60000,
  });
}

export function useListing(slug: string | undefined) {
  return useQuery({
    queryKey: ['junyang', 'listing', slug],
    queryFn: () => api.getListing(slug!),
    enabled: !!slug,
  });
}

export function useArticles() {
  return useQuery({
    queryKey: ['junyang', 'articles'],
    queryFn: api.getArticles,
    staleTime: 60000,
  });
}

export function useArticle(slug: string | undefined) {
  return useQuery({
    queryKey: ['junyang', 'article', slug],
    queryFn: () => api.getArticle(slug!),
    enabled: !!slug,
  });
}

export function useReviews() {
  return useQuery({
    queryKey: ['junyang', 'reviews'],
    queryFn: api.getReviews,
    staleTime: 60000,
  });
}
