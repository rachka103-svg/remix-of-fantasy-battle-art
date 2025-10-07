-- Create servers table
CREATE TABLE IF NOT EXISTS public.servers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  created_at timestamp with time zone DEFAULT now(),
  is_active boolean DEFAULT true,
  max_players integer DEFAULT 10000
);

-- Insert default servers
INSERT INTO public.servers (name, description) VALUES
  ('Server 1 - Dawn', 'The original battleground where legends began'),
  ('Server 2 - Eclipse', 'A realm of shadows and mystery'),
  ('Server 3 - Phoenix', 'Rise from the ashes in this fiery domain');

-- Add server_id to existing player tables
ALTER TABLE public.player_stats ADD COLUMN IF NOT EXISTS server_id uuid REFERENCES public.servers(id) ON DELETE CASCADE;
ALTER TABLE public.card_inventory ADD COLUMN IF NOT EXISTS server_id uuid REFERENCES public.servers(id) ON DELETE CASCADE;
ALTER TABLE public.game_progress ADD COLUMN IF NOT EXISTS server_id uuid REFERENCES public.servers(id) ON DELETE CASCADE;
ALTER TABLE public.character_evolutions ADD COLUMN IF NOT EXISTS server_id uuid REFERENCES public.servers(id) ON DELETE CASCADE;
ALTER TABLE public.milestones ADD COLUMN IF NOT EXISTS server_id uuid REFERENCES public.servers(id) ON DELETE CASCADE;

-- Create player_servers junction table to track which servers a player has data on
CREATE TABLE IF NOT EXISTS public.player_servers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  server_id uuid NOT NULL REFERENCES public.servers(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now(),
  last_login timestamp with time zone DEFAULT now(),
  UNIQUE(user_id, server_id)
);

-- Enable RLS
ALTER TABLE public.servers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_servers ENABLE ROW LEVEL SECURITY;

-- RLS Policies for servers (everyone can view active servers)
CREATE POLICY "Anyone can view active servers" ON public.servers
  FOR SELECT USING (is_active = true);

-- RLS Policies for player_servers
CREATE POLICY "Users can view their own server memberships" ON public.player_servers
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own server memberships" ON public.player_servers
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own server memberships" ON public.player_servers
  FOR UPDATE USING (auth.uid() = user_id);

-- Update existing RLS policies to include server_id checks (player_stats example)
DROP POLICY IF EXISTS "Users can view their own stats" ON public.player_stats;
CREATE POLICY "Users can view their own stats" ON public.player_stats
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own stats" ON public.player_stats;
CREATE POLICY "Users can insert their own stats" ON public.player_stats
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own stats" ON public.player_stats;
CREATE POLICY "Users can update their own stats" ON public.player_stats
  FOR UPDATE USING (auth.uid() = user_id);