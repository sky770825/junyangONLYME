import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

const DEFAULT = {
  brand_name: '蔡濬瑒｜房仲顧問',
  line_url: 'https://lin.ee/gINspHT',
  line_official_id: '@931aeinu',
  contact_phone: '0928-776-755',
  contact_email: 'liny14705@gmail.com',
  service_area: '楊梅區、埔心',
  office_address: '',
  service_area_detail: '',
  map_embed_url: '',
  business_hours: '',
};

export type SiteSettings = Record<string, string>;

export function useSiteSettings() {
  const { data = {}, isLoading } = useQuery({
    queryKey: ['site-settings'],
    queryFn: api.getSiteSettings,
    staleTime: 5 * 60 * 1000,
  });
  return {
    settings: { ...DEFAULT, ...data } as typeof DEFAULT & SiteSettings,
    isLoading,
  };
}
