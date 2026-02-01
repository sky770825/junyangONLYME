/**
 * junyang API 客戶端
 * 前端統一由此取得資料並寫入資料庫
 */

export const API_BASE = import.meta.env.VITE_API_URL || '/api';

/**
 * 物件圖片 URL：若為 Supabase Storage 則改走後端代理，避免 CORS/referrer 導致無法顯示
 */
export function getListingImageUrl(url: string | null | undefined): string {
  if (!url || typeof url !== 'string') return '/placeholder.svg';
  if (url.startsWith('/') || url.startsWith('data:')) return url;
  if (url.includes('supabase.co')) return `${API_BASE}/proxy-image?url=${encodeURIComponent(url)}`;
  return url;
}

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || res.statusText);
  }
  return res.json();
}

// ========== 公開讀取 ==========
export const api = {
  getMetrics: () => fetchApi<{ label: string; value: number; suffix: string; icon: string }[]>('/metrics'),
  getServices: () => fetchApi<{ id: string; slug: string; title: string; description: string; icon: string; features: string[] }[]>('/services'),
  getWorks: () => fetchApi<{ id: string; slug: string; title: string; thumbnail_url: string; video_url: string; platform: string; category: string; views: string }[]>('/works'),
  getWork: (slug: string) => fetchApi<{ id: string; slug: string; title: string; thumbnail_url: string; video_url: string } | null>(`/works/${slug}`),
  getListings: () => fetchApi<{ id: string; slug: string; title: string; price: number; size: number; layout: string; area: string; property_type: string; has_parking: boolean; highlight: string; thumbnail_url: string; images: string[] }[]>('/listings'),
  getListing: (slug: string) => fetchApi<{ id: string; slug: string; title: string; price: number; size: number; layout: string; area: string; property_type: string; has_parking: boolean; highlight: string; thumbnail_url: string; images: string[]; description: string } | null>(`/listings/${slug}`),
  getArticles: () => fetchApi<{ id: string; slug: string; title: string; excerpt: string; category: string; cover_image_url: string; read_time: number; published_at: string }[]>('/articles'),
  getArticle: (slug: string) => fetchApi<{ id: string; slug: string; title: string; excerpt: string; content: string; category: string; cover_image_url: string; read_time: number; published_at: string } | null>(`/articles/${slug}`),
  getReviews: () => fetchApi<{ id: string; name: string; type: string; rating: number; content: string; display_date: string }[]>('/reviews'),
  getSiteSettings: () => fetchApi<Record<string, string>>('/site-settings'),
};

// ========== 諮詢表單 POST ==========
export async function submitContactInquiry(data: {
  name: string;
  phone: string;
  email?: string;
  service_type?: string;
  message?: string;
}) {
  return fetch(`${API_BASE}/contact-inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

// ========== Admin API（需 API Key）==========
function adminHeaders() {
  const key = import.meta.env.VITE_JUNYANG_API_KEY;
  return key ? { 'X-API-Key': key } : {};
}

export const adminApi = {
  getListings: () => fetchApi<any[]>('/admin/listings', { headers: adminHeaders() }),
  createListing: (data: any) => fetchApi<any>('/admin/listings', { method: 'POST', body: JSON.stringify(data), headers: adminHeaders() }),
  updateListing: (id: string, data: any) => fetchApi<any>(`/admin/listings/${id}`, { method: 'PUT', body: JSON.stringify(data), headers: adminHeaders() }),
  deleteListing: (id: string) => fetchApi<any>(`/admin/listings/${id}`, { method: 'DELETE', headers: adminHeaders() }),
  getArticles: () => fetchApi<any[]>('/admin/articles', { headers: adminHeaders() }),
  getArticle: (id: string) => fetchApi<any>(`/admin/articles/${id}`, { headers: adminHeaders() }),
  createArticle: (data: any) => fetchApi<any>('/admin/articles', { method: 'POST', body: JSON.stringify(data), headers: adminHeaders() }),
  updateArticle: (id: string, data: any) => fetchApi<any>(`/admin/articles/${id}`, { method: 'PUT', body: JSON.stringify(data), headers: adminHeaders() }),
  deleteArticle: (id: string) => fetchApi<any>(`/admin/articles/${id}`, { method: 'DELETE', headers: adminHeaders() }),
  getWorks: () => fetchApi<any[]>('/admin/works', { headers: adminHeaders() }),
  createWork: (data: any) => fetchApi<any>('/admin/works', { method: 'POST', body: JSON.stringify(data), headers: adminHeaders() }),
  updateWork: (id: string, data: any) => fetchApi<any>(`/admin/works/${id}`, { method: 'PUT', body: JSON.stringify(data), headers: adminHeaders() }),
  deleteWork: (id: string) => fetchApi<any>(`/admin/works/${id}`, { method: 'DELETE', headers: adminHeaders() }),
  getContactInquiries: () => fetchApi<any[]>('/admin/contact-inquiries', { headers: adminHeaders() }),
  getSiteSettings: () => fetchApi<Record<string, string>>('/admin/site-settings', { headers: adminHeaders() }),
  updateSiteSettings: (settings: Record<string, string>) =>
    fetchApi<{ success: boolean }>('/admin/site-settings', {
      method: 'PUT',
      body: JSON.stringify({ settings }),
      headers: adminHeaders(),
    }),
  // 媒體庫（junyang.media_assets）
  getMedia: () => fetchApi<MediaAsset[]>('/admin/media', { headers: adminHeaders() }),
  createMedia: (data: MediaAssetCreate) => fetchApi<MediaAsset>('/admin/media', { method: 'POST', body: JSON.stringify(data), headers: adminHeaders() }),
  updateMedia: (id: string, data: Partial<MediaAssetCreate>) => fetchApi<MediaAsset>(`/admin/media/${id}`, { method: 'PUT', body: JSON.stringify(data), headers: adminHeaders() }),
  deleteMedia: (id: string) => fetchApi<{ success: boolean }>(`/admin/media/${id}`, { method: 'DELETE', headers: adminHeaders() }),
};

/** 媒體庫項目（junyang.media_assets） */
export interface MediaAsset {
  id: string;
  name: string;
  description: string | null;
  media_type: 'image' | 'video' | 'document';
  source: 'upload' | 'external';
  url: string;
  thumbnail_url: string | null;
  storage_path: string | null;
  file_name: string | null;
  mime_type: string | null;
  file_size: number | null;
  width: number | null;
  height: number | null;
  platform: string | null;
  alt_text: string | null;
  aspect_ratio: string | null;
  sort_order: number;
  is_active: boolean;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export type MediaAssetCreate = Pick<MediaAsset, 'name' | 'media_type' | 'source' | 'url'> & Partial<Omit<MediaAsset, 'id' | 'name' | 'media_type' | 'source' | 'url' | 'created_at' | 'updated_at'>>;
