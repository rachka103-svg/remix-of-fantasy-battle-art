-- Fix game_progress unique constraint to support multiple servers per user
ALTER TABLE public.game_progress DROP CONSTRAINT IF EXISTS game_progress_user_id_key;

-- Add composite unique constraint for user_id and server_id
ALTER TABLE public.game_progress ADD CONSTRAINT game_progress_user_server_unique UNIQUE (user_id, server_id);

-- Create bot_users table for Arena battles
CREATE TABLE IF NOT EXISTS public.bot_users (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  bot_name text NOT NULL,
  bot_level integer NOT NULL DEFAULT 1,
  bot_rating integer NOT NULL DEFAULT 1000,
  team_composition jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  is_active boolean DEFAULT true
);

-- Enable RLS for bot_users
ALTER TABLE public.bot_users ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read active bots (for matchmaking)
CREATE POLICY "Anyone can view active bots" ON public.bot_users
  FOR SELECT USING (is_active = true);

-- Insert sample bot users with varied team compositions
INSERT INTO public.bot_users (bot_name, bot_level, bot_rating, team_composition) VALUES
  ('ShadowKnight', 15, 1200, '[{"id":"joan-of-arc","level":15,"power":1500},{"id":"mulan","level":14,"power":1400},{"id":"boudica","level":13,"power":1300},{"id":"tomoe-gozen","level":12,"power":1200}]'),
  ('CrystalMage', 20, 1500, '[{"id":"cleopatra","level":20,"power":2000},{"id":"nefertiti","level":19,"power":1900},{"id":"wu-zetian","level":18,"power":1800},{"id":"hatshepsut","level":17,"power":1700}]'),
  ('IronFist', 18, 1350, '[{"id":"nakano-takeko","level":18,"power":1800},{"id":"khutulun","level":17,"power":1700},{"id":"laskarina","level":16,"power":1600},{"id":"zenobia","level":15,"power":1500}]'),
  ('MysticSage', 22, 1600, '[{"id":"artemis","level":22,"power":2200},{"id":"athena","level":21,"power":2100},{"id":"freya","level":20,"power":2000},{"id":"ishtar","level":19,"power":1900}]'),
  ('StormBreaker', 16, 1250, '[{"id":"grace-omalley","level":16,"power":1600},{"id":"ching-shih","level":15,"power":1500},{"id":"anne-bonny","level":14,"power":1400},{"id":"mary-read","level":13,"power":1300}]'),
  ('PhoenixRider', 25, 1800, '[{"id":"theodora","level":25,"power":2500},{"id":"isabella","level":24,"power":2400},{"id":"catherine","level":23,"power":2300},{"id":"victoria","level":22,"power":2200}]'),
  ('NightBlade', 12, 1100, '[{"id":"scathach","level":12,"power":1200},{"id":"morgana","level":11,"power":1100},{"id":"banshee","level":10,"power":1000},{"id":"circe","level":9,"power":900}]'),
  ('ThunderLord', 30, 2000, '[{"id":"amaterasu","level":30,"power":3000},{"id":"freydis","level":29,"power":2900},{"id":"maeve","level":28,"power":2800},{"id":"brigid","level":27,"power":2700}]')
ON CONFLICT DO NOTHING;