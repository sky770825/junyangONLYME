-- ===========================================
-- junyangONLYME Schema - 房仲個人品牌網站
-- Supabase 專案: sqgrnowrcvspxhuudrqc
-- 所有資料、圖片、檔案皆以 junyangONLYME 命名區分
-- ===========================================

CREATE SCHEMA IF NOT EXISTS junyangonlyme;

-- 1. ENUM types
CREATE TYPE junyangonlyme.app_role AS ENUM ('admin', 'editor', 'staff', 'member');
CREATE TYPE junyangonlyme.article_status AS ENUM ('draft', 'scheduled', 'published');
CREATE TYPE junyangonlyme.booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');
CREATE TYPE junyangonlyme.media_type AS ENUM ('image', 'video', 'document');
CREATE TYPE junyangonlyme.media_source AS ENUM ('upload', 'external');
CREATE TYPE junyangonlyme.inquiry_status AS ENUM ('pending', 'read', 'replied', 'closed');

-- 2. Users
CREATE TABLE junyangonlyme.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  password_hash TEXT,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Profiles
CREATE TABLE junyangonlyme.profiles (
  id UUID PRIMARY KEY REFERENCES junyangonlyme.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. User roles
CREATE TABLE junyangonlyme.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES junyangonlyme.users(id) ON DELETE CASCADE NOT NULL,
  role junyangonlyme.app_role NOT NULL DEFAULT 'member',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- 5. Site settings
CREATE TABLE junyangonlyme.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  value_json JSONB,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES junyangonlyme.users(id)
);

-- 6. Site sections
CREATE TABLE junyangonlyme.site_sections (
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
  updated_by UUID REFERENCES junyangonlyme.users(id),
  UNIQUE (page, section_key)
);

-- 7. Uploads (圖片/檔案上傳 - junyangONLYME 專用)
CREATE TABLE junyangonlyme.uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER,
  storage_path TEXT NOT NULL,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  width INTEGER,
  height INTEGER,
  bucket TEXT,
  upload_source TEXT,
  related_id UUID,
  alt_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES junyangonlyme.users(id)
);

CREATE INDEX junyangonlyme_uploads_related ON junyangonlyme.uploads(related_id);
CREATE INDEX junyangonlyme_uploads_source ON junyangonlyme.uploads(upload_source);

-- 8. Media assets (junyangONLYME 媒體庫)
CREATE TABLE junyangonlyme.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  media_type junyangonlyme.media_type NOT NULL,
  source junyangonlyme.media_source NOT NULL,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  storage_path TEXT,
  file_name TEXT,
  mime_type TEXT,
  file_size INTEGER,
  width INTEGER,
  height INTEGER,
  platform TEXT,
  alt_text TEXT,
  aspect_ratio TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  tags TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES junyangonlyme.users(id)
);

-- 9. Articles (房產知識)
CREATE TABLE junyangonlyme.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT,
  cover_image_url TEXT,
  cover_image_id UUID REFERENCES junyangonlyme.uploads(id),
  category TEXT,
  tags TEXT[],
  status junyangonlyme.article_status NOT NULL DEFAULT 'draft',
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  seo_title TEXT,
  seo_description TEXT,
  read_time INTEGER,
  view_count INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  author_id UUID REFERENCES junyangonlyme.users(id),
  author_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. Works (影音作品)
CREATE TABLE junyangonlyme.works (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  thumbnail_id UUID REFERENCES junyangonlyme.uploads(id),
  video_url TEXT,
  video_id UUID REFERENCES junyangonlyme.uploads(id),
  platform TEXT,
  category TEXT,
  views TEXT,
  tags TEXT[],
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES junyangonlyme.users(id)
);

-- 11. Listings (精選物件)
CREATE TABLE junyangonlyme.listings (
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
  image_ids UUID[],
  thumbnail_url TEXT,
  thumbnail_id UUID REFERENCES junyangonlyme.uploads(id),
  detail_url TEXT,
  features JSONB,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  view_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES junyangonlyme.users(id)
);

-- 12. Contact inquiries (諮詢表單)
CREATE TABLE junyangonlyme.contact_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  service_type TEXT,
  message TEXT,
  status junyangonlyme.inquiry_status NOT NULL DEFAULT 'pending',
  source_page TEXT,
  ip_address INET,
  user_agent TEXT,
  read_at TIMESTAMPTZ,
  replied_at TIMESTAMPTZ,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 13. Reviews (評價)
CREATE TABLE junyangonlyme.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  content TEXT NOT NULL,
  avatar_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  display_date TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 14. Services (服務項目)
CREATE TABLE junyangonlyme.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT,
  image_url TEXT,
  features JSONB,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 15. FAQs
CREATE TABLE junyangonlyme.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 16. Metrics (首頁數據)
CREATE TABLE junyangonlyme.metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  value INTEGER NOT NULL,
  suffix TEXT NOT NULL DEFAULT '',
  icon TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 17. Membership tiers
CREATE TABLE junyangonlyme.membership_tiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tier_key TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  priority INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 18. Booking rules
CREATE TABLE junyangonlyme.booking_rules (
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

-- 19. Booking exceptions
CREATE TABLE junyangonlyme.booking_exceptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_key TEXT NOT NULL,
  exception_date DATE NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT false,
  start_time TIME,
  end_time TIME,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES junyangonlyme.users(id),
  UNIQUE (resource_key, exception_date)
);

-- 20. Bookings
CREATE TABLE junyangonlyme.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_key TEXT NOT NULL,
  user_id UUID REFERENCES junyangonlyme.users(id) ON DELETE CASCADE NOT NULL,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status junyangonlyme.booking_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (resource_key, booking_date, start_time)
);

-- 21. Helper functions
CREATE OR REPLACE FUNCTION junyangonlyme.has_role(_user_id UUID, _role junyangonlyme.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM junyangonlyme.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION junyangonlyme.is_admin_or_editor(_user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM junyangonlyme.user_roles WHERE user_id = _user_id AND role IN ('admin', 'editor'))
$$;

-- 22. Auto-create profile
CREATE OR REPLACE FUNCTION junyangonlyme.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO junyangonlyme.profiles (id, email, full_name, phone, avatar_url)
  VALUES (NEW.id, NEW.email, NEW.full_name, NEW.phone, NEW.avatar_url);
  INSERT INTO junyangonlyme.user_roles (user_id, role) VALUES (NEW.id, 'member');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_user_created
  AFTER INSERT ON junyangonlyme.users
  FOR EACH ROW EXECUTE FUNCTION junyangonlyme.handle_new_user();

-- 23. updated_at trigger
CREATE OR REPLACE FUNCTION junyangonlyme.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at BEFORE UPDATE ON junyangonlyme.users
  FOR EACH ROW EXECUTE FUNCTION junyangonlyme.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON junyangonlyme.profiles
  FOR EACH ROW EXECUTE FUNCTION junyangonlyme.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON junyangonlyme.site_settings
  FOR EACH ROW EXECUTE FUNCTION junyangonlyme.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON junyangonlyme.site_sections
  FOR EACH ROW EXECUTE FUNCTION junyangonlyme.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON junyangonlyme.media_assets
  FOR EACH ROW EXECUTE FUNCTION junyangonlyme.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON junyangonlyme.articles
  FOR EACH ROW EXECUTE FUNCTION junyangonlyme.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON junyangonlyme.works
  FOR EACH ROW EXECUTE FUNCTION junyangonlyme.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON junyangonlyme.listings
  FOR EACH ROW EXECUTE FUNCTION junyangonlyme.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON junyangonlyme.reviews
  FOR EACH ROW EXECUTE FUNCTION junyangonlyme.handle_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON junyangonlyme.bookings
  FOR EACH ROW EXECUTE FUNCTION junyangonlyme.handle_updated_at();

-- 24. Seed data (junyangONLYME 預設值)
INSERT INTO junyangonlyme.site_settings (key, value, description) VALUES
  ('contact_phone', '0928-776-755', '聯絡電話'),
  ('contact_email', 'liny14705@gmail.com', 'Email'),
  ('line_url', 'https://lin.ee/gINspHT', 'LINE 連結'),
  ('line_official_id', '@931aeinu', 'LINE 官方帳號'),
  ('service_area', '楊梅區、埔心', '服務區域')
ON CONFLICT (key) DO NOTHING;

INSERT INTO junyangonlyme.metrics (label, value, suffix, icon, sort_order) VALUES
  ('成交案件', 168, '+', 'handshake', 1),
  ('委託物件', 320, '+', 'home', 2),
  ('影片曝光', 850, '萬+', 'play', 3),
  ('客戶滿意度', 98, '%', 'star', 4);
