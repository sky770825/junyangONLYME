-- ===========================================
-- 1. Create ENUM types for roles and statuses
-- ===========================================
CREATE TYPE public.app_role AS ENUM ('admin', 'editor', 'staff', 'member');
CREATE TYPE public.article_status AS ENUM ('draft', 'scheduled', 'published');
CREATE TYPE public.booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');
CREATE TYPE public.media_type AS ENUM ('image', 'video');
CREATE TYPE public.media_source AS ENUM ('upload', 'external');

-- ===========================================
-- 2. Create profiles table (user profiles)
-- ===========================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ===========================================
-- 3. Create user_roles table (separate from profiles for security)
-- ===========================================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'member',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- ===========================================
-- 4. Create membership_tiers table
-- ===========================================
CREATE TABLE public.membership_tiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tier_key TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  priority INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ===========================================
-- 5. Create site_settings table (global settings)
-- ===========================================
CREATE TABLE public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  value_json JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id)
);

-- ===========================================
-- 6. Create site_sections table (page sections content)
-- ===========================================
CREATE TABLE public.site_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page TEXT NOT NULL,
  section_key TEXT NOT NULL,
  title TEXT,
  subtitle TEXT,
  body TEXT,
  cta_text TEXT,
  cta_link TEXT,
  data JSONB,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id),
  UNIQUE (page, section_key)
);

-- ===========================================
-- 7. Create media_assets table
-- ===========================================
CREATE TABLE public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  media_type media_type NOT NULL,
  source media_source NOT NULL,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  platform TEXT,
  alt_text TEXT,
  aspect_ratio TEXT,
  file_size INTEGER,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  tags TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- ===========================================
-- 8. Create articles table
-- ===========================================
CREATE TABLE public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT,
  cover_image_url TEXT,
  category TEXT,
  tags TEXT[],
  status article_status NOT NULL DEFAULT 'draft',
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  seo_title TEXT,
  seo_description TEXT,
  read_time INTEGER,
  view_count INTEGER NOT NULL DEFAULT 0,
  author_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ===========================================
-- 9. Create works table (video works/portfolio)
-- ===========================================
CREATE TABLE public.works (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  video_url TEXT,
  platform TEXT,
  category TEXT,
  views TEXT,
  tags TEXT[],
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- ===========================================
-- 10. Create listings table (property listings)
-- ===========================================
CREATE TABLE public.listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  price DECIMAL(12, 2),
  size DECIMAL(10, 2),
  layout TEXT,
  area TEXT,
  property_type TEXT,
  has_parking BOOLEAN NOT NULL DEFAULT false,
  highlight TEXT,
  address TEXT,
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  images TEXT[],
  thumbnail_url TEXT,
  features JSONB,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- ===========================================
-- 11. Create booking_rules table (weekly rules)
-- ===========================================
CREATE TABLE public.booking_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_key TEXT NOT NULL,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  slot_duration_minutes INTEGER NOT NULL DEFAULT 60,
  max_bookings_per_slot INTEGER NOT NULL DEFAULT 1,
  tier_min TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (resource_key, day_of_week, start_time)
);

-- ===========================================
-- 12. Create booking_exceptions table (special dates)
-- ===========================================
CREATE TABLE public.booking_exceptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_key TEXT NOT NULL,
  exception_date DATE NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT false,
  start_time TIME,
  end_time TIME,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  UNIQUE (resource_key, exception_date)
);

-- ===========================================
-- 13. Create bookings table
-- ===========================================
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_key TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status booking_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (resource_key, booking_date, start_time)
);

-- ===========================================
-- 14. Create security definer function for role checking
-- ===========================================
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to check if user has admin or editor role
CREATE OR REPLACE FUNCTION public.is_admin_or_editor(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('admin', 'editor')
  )
$$;

-- Function to check if user has any staff+ role
CREATE OR REPLACE FUNCTION public.is_staff_or_above(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('admin', 'editor', 'staff')
  )
$$;

-- ===========================================
-- 15. Create trigger function for updated_at
-- ===========================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Apply updated_at triggers
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.site_sections
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.media_assets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.articles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.works
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.listings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ===========================================
-- 16. Create trigger for auto-creating profile on signup
-- ===========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  
  -- Auto-assign member role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'member');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ===========================================
-- 17. Enable RLS on all tables
-- ===========================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.works ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_exceptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- ===========================================
-- 18. RLS Policies for profiles
-- ===========================================
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admin can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_staff_or_above(auth.uid()));

-- ===========================================
-- 19. RLS Policies for user_roles
-- ===========================================
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Only admin can manage roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- ===========================================
-- 20. RLS Policies for membership_tiers (public read)
-- ===========================================
CREATE POLICY "Anyone can read membership tiers"
  ON public.membership_tiers FOR SELECT
  USING (true);

CREATE POLICY "Only admin can manage tiers"
  ON public.membership_tiers FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- ===========================================
-- 21. RLS Policies for site_settings (public read)
-- ===========================================
CREATE POLICY "Anyone can read site settings"
  ON public.site_settings FOR SELECT
  USING (true);

CREATE POLICY "Admin/editor can manage site settings"
  ON public.site_settings FOR ALL
  USING (public.is_admin_or_editor(auth.uid()));

-- ===========================================
-- 22. RLS Policies for site_sections (public read active only)
-- ===========================================
CREATE POLICY "Anyone can read active sections"
  ON public.site_sections FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin/editor can read all sections"
  ON public.site_sections FOR SELECT
  USING (public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admin/editor can manage sections"
  ON public.site_sections FOR ALL
  USING (public.is_admin_or_editor(auth.uid()));

-- ===========================================
-- 23. RLS Policies for media_assets (public read active)
-- ===========================================
CREATE POLICY "Anyone can read active media"
  ON public.media_assets FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin/editor can read all media"
  ON public.media_assets FOR SELECT
  USING (public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admin/editor can manage media"
  ON public.media_assets FOR ALL
  USING (public.is_admin_or_editor(auth.uid()));

-- ===========================================
-- 24. RLS Policies for articles
-- ===========================================
CREATE POLICY "Anyone can read published articles"
  ON public.articles FOR SELECT
  USING (status = 'published' AND (published_at IS NULL OR published_at <= now()));

CREATE POLICY "Admin/editor can read all articles"
  ON public.articles FOR SELECT
  USING (public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admin/editor can manage articles"
  ON public.articles FOR ALL
  USING (public.is_admin_or_editor(auth.uid()));

-- ===========================================
-- 25. RLS Policies for works (public read active)
-- ===========================================
CREATE POLICY "Anyone can read active works"
  ON public.works FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin/editor can read all works"
  ON public.works FOR SELECT
  USING (public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admin/editor can manage works"
  ON public.works FOR ALL
  USING (public.is_admin_or_editor(auth.uid()));

-- ===========================================
-- 26. RLS Policies for listings (public read active)
-- ===========================================
CREATE POLICY "Anyone can read active listings"
  ON public.listings FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin/editor can read all listings"
  ON public.listings FOR SELECT
  USING (public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admin/editor can manage listings"
  ON public.listings FOR ALL
  USING (public.is_admin_or_editor(auth.uid()));

-- ===========================================
-- 27. RLS Policies for booking_rules (public read active)
-- ===========================================
CREATE POLICY "Anyone can read active booking rules"
  ON public.booking_rules FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin can manage booking rules"
  ON public.booking_rules FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- ===========================================
-- 28. RLS Policies for booking_exceptions (public read)
-- ===========================================
CREATE POLICY "Anyone can read booking exceptions"
  ON public.booking_exceptions FOR SELECT
  USING (true);

CREATE POLICY "Admin can manage booking exceptions"
  ON public.booking_exceptions FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- ===========================================
-- 29. RLS Policies for bookings
-- ===========================================
CREATE POLICY "Users can view own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own pending bookings"
  ON public.bookings FOR UPDATE
  USING (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Staff can view all bookings"
  ON public.bookings FOR SELECT
  USING (public.is_staff_or_above(auth.uid()));

CREATE POLICY "Staff can manage all bookings"
  ON public.bookings FOR ALL
  USING (public.is_staff_or_above(auth.uid()));

-- ===========================================
-- 30. Create storage buckets
-- ===========================================
INSERT INTO storage.buckets (id, name, public) VALUES ('media', 'media', true);

-- Storage policies for media bucket
CREATE POLICY "Anyone can view media files"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media');

CREATE POLICY "Admin/editor can upload media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'media' AND public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admin/editor can update media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'media' AND public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admin/editor can delete media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'media' AND public.is_admin_or_editor(auth.uid()));