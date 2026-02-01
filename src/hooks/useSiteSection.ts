import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';

export interface SiteSection {
  id: string;
  page: string;
  section_key: string;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  cta_text: string | null;
  cta_link: string | null;
  data: Json | null;
  sort_order: number;
  is_active: boolean;
}

// Fetch a single section by page and section_key
export const useSiteSection = (page: string, sectionKey: string) => {
  return useQuery({
    queryKey: ['site_section', page, sectionKey],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('site_sections')
        .select('*')
        .eq('page', page)
        .eq('section_key', sectionKey)
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;
      return data as SiteSection | null;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  });
};

// Fetch all sections for a page
export const useSiteSections = (page: string) => {
  return useQuery({
    queryKey: ['site_sections', page],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('site_sections')
        .select('*')
        .eq('page', page)
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return (data || []) as SiteSection[];
    },
    staleTime: 5 * 60 * 1000,
  });
};

// Fetch multiple pages' sections at once (for global + page specific)
export const useMultiPageSections = (pages: string[]) => {
  return useQuery({
    queryKey: ['site_sections_multi', ...pages],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('site_sections')
        .select('*')
        .in('page', pages)
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      
      // Group by page
      const grouped: Record<string, SiteSection[]> = {};
      pages.forEach(p => grouped[p] = []);
      
      (data || []).forEach((section: SiteSection) => {
        if (grouped[section.page]) {
          grouped[section.page].push(section);
        }
      });
      
      return grouped;
    },
    staleTime: 5 * 60 * 1000,
  });
};

// Helper to get a specific section from grouped data
export const getSectionByKey = (
  sections: SiteSection[] | undefined,
  sectionKey: string
): SiteSection | undefined => {
  return sections?.find(s => s.section_key === sectionKey);
};

// Fetch all sections for admin (including inactive)
export const useAdminSiteSections = (page?: string) => {
  return useQuery({
    queryKey: ['admin_site_sections', page],
    queryFn: async () => {
      let query = supabase
        .from('site_sections')
        .select('*')
        .order('page', { ascending: true })
        .order('sort_order', { ascending: true });

      if (page && page !== 'all') {
        query = query.eq('page', page);
      }

      const { data, error } = await query;

      if (error) throw error;
      return (data || []) as SiteSection[];
    },
  });
};
