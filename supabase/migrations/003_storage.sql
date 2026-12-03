-- BOOKVERSE Storage Buckets & Policies (003_storage.sql)

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('book-covers', 'book-covers', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('category-images', 'category-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('author-images', 'author-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('profile-avatars', 'profile-avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('homepage-banners', 'homepage-banners', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO NOTHING;

-- Public read access for all 5 storefront/avatar buckets
CREATE POLICY "Public read bookverse media" ON storage.objects
  FOR SELECT USING (
    bucket_id IN ('book-covers', 'category-images', 'author-images', 'profile-avatars', 'homepage-banners')
  );

-- Only admins can upload/update/delete catalog, author, category, and banner images
CREATE POLICY "Admins manage catalog storage" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('book-covers', 'category-images', 'author-images', 'homepage-banners')
    AND public.is_admin()
  );

CREATE POLICY "Admins update catalog storage" ON storage.objects
  FOR UPDATE USING (
    bucket_id IN ('book-covers', 'category-images', 'author-images', 'homepage-banners')
    AND public.is_admin()
  );

CREATE POLICY "Admins delete catalog storage" ON storage.objects
  FOR DELETE USING (
    bucket_id IN ('book-covers', 'category-images', 'author-images', 'homepage-banners')
    AND public.is_admin()
  );

-- Authenticated users can upload/update/delete ONLY inside their own folder: profile-avatars/<uid>/*
CREATE POLICY "Users upload own avatar" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'profile-avatars'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users update own avatar" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'profile-avatars'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users delete own avatar" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'profile-avatars'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
