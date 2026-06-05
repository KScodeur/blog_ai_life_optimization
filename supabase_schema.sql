-- Supabase Database Schema Setup for SEO Blog Platform
-- Copy and run this script in your Supabase SQL Editor (https://supabase.com/dashboard)

-- 1. Create custom profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'editor' CHECK (role IN ('admin', 'editor')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public read-access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.profiles;

CREATE POLICY "Allow public read-access to profiles" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Allow users to update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- 2. Create categories table
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  color TEXT DEFAULT 'indigo' NOT NULL, -- Tailwind color name or hex
  icon TEXT DEFAULT 'BookOpen' NOT NULL, -- Lucide icon key
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on categories
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public read-access to categories" ON public.categories;
DROP POLICY IF EXISTS "Allow authenticated staff to write categories" ON public.categories;

CREATE POLICY "Allow public read-access to categories" ON public.categories
  FOR SELECT USING (true);

CREATE POLICY "Allow authenticated staff to write categories" ON public.categories
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'editor'))
  );

-- Insert default categories if they don't exist
INSERT INTO public.categories (name, slug, description, color, icon)
VALUES 
  ('Productivité IA', 'ai-productivity', 'Utilisez l''intelligence artificielle pour optimiser votre flux de travail quotidien et vos tâches.', 'emerald', 'Cpu'),
  ('Générer des revenus', 'money-making', 'Découvrez les modèles commerciaux alimentés par l''IA, les activités secondaires et les stratégies d''automatisation.', 'amber', 'Coins'),
  ('Apprentissage optimisé', 'learning-optimization', 'Accélérez votre courbe d''apprentissage et maîtrisez de nouveaux concepts en utilisant des techniques optimisées.', 'indigo', 'GraduationCap')
ON CONFLICT (slug) DO NOTHING;

-- 3. Create posts table
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  content TEXT NOT NULL,
  meta_description TEXT NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published')) NOT NULL,
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  featured_image TEXT,
  views_count INTEGER DEFAULT 0 NOT NULL,
  read_time_minutes INTEGER DEFAULT 0 NOT NULL,
  seo_keywords TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
  faq JSONB DEFAULT '[]'::JSONB NOT NULL, -- Array of {question, answer}
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create index for status + scheduling query speed
CREATE INDEX IF NOT EXISTS idx_posts_status_published ON public.posts(status, scheduled_at, published_at);
CREATE INDEX IF NOT EXISTS idx_posts_slug ON public.posts(slug);

-- Enable RLS on posts
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public read-access to published posts" ON public.posts;
DROP POLICY IF EXISTS "Allow editors to manage all posts" ON public.posts;

CREATE POLICY "Allow public read-access to published posts" ON public.posts
  FOR SELECT USING (
    status = 'published' AND (scheduled_at IS NULL OR scheduled_at <= NOW())
  );

CREATE POLICY "Allow editors to manage all posts" ON public.posts
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'editor'))
  );

-- 4. Create analytics table
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
  event_type TEXT CHECK (event_type IN ('view', 'ping')) NOT NULL,
  visitor_id TEXT NOT NULL, -- Anonymous hashed id or browser cookie identifier
  session_id TEXT NOT NULL, -- Active reading session ID
  duration_seconds INTEGER DEFAULT 0 NOT NULL, -- Accumulated read duration
  referrer TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS on analytics
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public inserts to analytics" ON public.analytics_events;
DROP POLICY IF EXISTS "Allow admin to read analytics" ON public.analytics_events;

CREATE POLICY "Allow public inserts to analytics" ON public.analytics_events
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow admin to read analytics" ON public.analytics_events
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'editor'))
  );

-- 5. Trigger to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (new.id, new.email, COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)), 'editor');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 6. Helper function to increment view counts safely
CREATE OR REPLACE FUNCTION public.increment_post_views(post_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.posts
  SET views_count = views_count + 1
  WHERE id = post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
