-- Immersive Subs Lite Row Level Security Policies
-- Run this after schema.sql

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE clips ENABLE ROW LEVEL SECURITY;
ALTER TABLE caption_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE phrase_saves ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Profiles policies
-- Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = user_id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Creators policies
-- Anyone can read creators
CREATE POLICY "Public can read creators"
  ON creators FOR SELECT
  TO authenticated, anon
  USING (true);

-- Only owner can insert/update/delete their creator profile
CREATE POLICY "Owner can manage creator"
  ON creators FOR ALL
  USING (auth.uid() = owner_user_id);

-- Clips policies
-- Anyone can read published clips
CREATE POLICY "Public can read published clips"
  ON clips FOR SELECT
  TO authenticated, anon
  USING (status = 'published');

-- Creator can read all their clips (including drafts)
CREATE POLICY "Creator can read own clips"
  ON clips FOR SELECT
  USING (auth.uid() = creator_id);

-- Creator can insert their own clips
CREATE POLICY "Creator can insert clips"
  ON clips FOR INSERT
  WITH CHECK (auth.uid() = creator_id);

-- Creator can update their own clips
CREATE POLICY "Creator can update own clips"
  ON clips FOR UPDATE
  USING (auth.uid() = creator_id);

-- Creator can delete their own clips
CREATE POLICY "Creator can delete own clips"
  ON clips FOR DELETE
  USING (auth.uid() = creator_id);

-- Caption segments policies
-- Anyone can read segments of published clips
CREATE POLICY "Public can read segments of published clips"
  ON caption_segments FOR SELECT
  TO authenticated, anon
  USING (
    EXISTS (
      SELECT 1 FROM clips
      WHERE clips.id = caption_segments.clip_id
      AND clips.status = 'published'
    )
  );

-- Creator can read all segments of their clips
CREATE POLICY "Creator can read own clip segments"
  ON caption_segments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clips
      WHERE clips.id = caption_segments.clip_id
      AND clips.creator_id = auth.uid()
    )
  );

-- Creator can insert segments for their clips
CREATE POLICY "Creator can insert segments"
  ON caption_segments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM clips
      WHERE clips.id = caption_segments.clip_id
      AND clips.creator_id = auth.uid()
    )
  );

-- Creator can update segments for their clips
CREATE POLICY "Creator can update segments"
  ON caption_segments FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM clips
      WHERE clips.id = caption_segments.clip_id
      AND clips.creator_id = auth.uid()
    )
  );

-- Creator can delete segments for their clips
CREATE POLICY "Creator can delete segments"
  ON caption_segments FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM clips
      WHERE clips.id = caption_segments.clip_id
      AND clips.creator_id = auth.uid()
    )
  );

-- Phrase saves policies
-- Users can only read their own saves
CREATE POLICY "Users can read own phrase saves"
  ON phrase_saves FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own saves
CREATE POLICY "Users can insert phrase saves"
  ON phrase_saves FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own saves
CREATE POLICY "Users can update own phrase saves"
  ON phrase_saves FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own saves
CREATE POLICY "Users can delete own phrase saves"
  ON phrase_saves FOR DELETE
  USING (auth.uid() = user_id);

-- Review items policies
-- Users can only read their own review items
CREATE POLICY "Users can read own review items"
  ON review_items FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own review items
CREATE POLICY "Users can insert review items"
  ON review_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own review items
CREATE POLICY "Users can update own review items"
  ON review_items FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own review items
CREATE POLICY "Users can delete own review items"
  ON review_items FOR DELETE
  USING (auth.uid() = user_id);

-- Subscriptions policies
-- Users can only read their own subscription
CREATE POLICY "Users can read own subscription"
  ON subscriptions FOR SELECT
  USING (auth.uid() = user_id);

-- Service role can manage subscriptions (for webhooks)
-- Note: Service role bypasses RLS, so no explicit policy needed

-- Events policies
-- Users can insert their own events
CREATE POLICY "Users can insert own events"
  ON events FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Anonymous users can insert events without user_id
CREATE POLICY "Anon can insert anonymous events"
  ON events FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

-- Users can read their own events
CREATE POLICY "Users can read own events"
  ON events FOR SELECT
  USING (auth.uid() = user_id);

-- Storage policies (for clips bucket)
-- Note: These need to be set up in Supabase Dashboard
-- or via supabase CLI

-- Create storage bucket for clips if using Supabase storage
-- This should be done via Supabase Dashboard or CLI:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('clips', 'clips', false);

-- Storage policy examples (run in Supabase SQL editor):
-- CREATE POLICY "Authenticated users can upload clips"
--   ON storage.objects FOR INSERT
--   TO authenticated
--   WITH CHECK (bucket_id = 'clips' AND auth.uid()::text = (storage.foldername(name))[1]);

-- CREATE POLICY "Public can read published clip videos"
--   ON storage.objects FOR SELECT
--   TO authenticated, anon
--   USING (bucket_id = 'clips');
