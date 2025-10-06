-- Create player stats table for tracking progress
CREATE TABLE IF NOT EXISTS public.player_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  total_power INTEGER DEFAULT 0,
  pvp_wins INTEGER DEFAULT 0,
  pvp_losses INTEGER DEFAULT 0,
  pvp_rating INTEGER DEFAULT 1000,
  total_gems INTEGER DEFAULT 0,
  total_battles INTEGER DEFAULT 0,
  highest_stage INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create character evolutions table
CREATE TABLE IF NOT EXISTS public.character_evolutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  character_id TEXT NOT NULL,
  evolution_level INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, character_id)
);

-- Create milestones table
CREATE TABLE IF NOT EXISTS public.milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  milestone_type TEXT NOT NULL,
  milestone_value INTEGER NOT NULL,
  gems_reward INTEGER NOT NULL,
  claimed BOOLEAN DEFAULT false,
  claimed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create events table
CREATE TABLE IF NOT EXISTS public.game_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  rewards JSONB DEFAULT '{}',
  start_time TIMESTAMP WITH TIME ZONE DEFAULT now(),
  end_time TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create PVP matches table
CREATE TABLE IF NOT EXISTS public.pvp_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player1_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  player2_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  winner_id UUID REFERENCES auth.users(id),
  player1_team JSONB NOT NULL,
  player2_team JSONB NOT NULL,
  battle_log JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.player_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.character_evolutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pvp_matches ENABLE ROW LEVEL SECURITY;

-- RLS Policies for player_stats
CREATE POLICY "Users can view their own stats"
  ON public.player_stats FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own stats"
  ON public.player_stats FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own stats"
  ON public.player_stats FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for character_evolutions
CREATE POLICY "Users can view their own evolutions"
  ON public.character_evolutions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own evolutions"
  ON public.character_evolutions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own evolutions"
  ON public.character_evolutions FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for milestones
CREATE POLICY "Users can view their own milestones"
  ON public.milestones FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own milestones"
  ON public.milestones FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own milestones"
  ON public.milestones FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for game_events
CREATE POLICY "Everyone can view active events"
  ON public.game_events FOR SELECT
  USING (is_active = true);

-- RLS Policies for pvp_matches
CREATE POLICY "Users can view their own matches"
  ON public.pvp_matches FOR SELECT
  USING (auth.uid() = player1_id OR auth.uid() = player2_id);

CREATE POLICY "Users can insert their own matches"
  ON public.pvp_matches FOR INSERT
  WITH CHECK (auth.uid() = player1_id OR auth.uid() = player2_id);

-- Create updated_at trigger for player_stats
CREATE TRIGGER update_player_stats_updated_at
  BEFORE UPDATE ON public.player_stats
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create updated_at trigger for character_evolutions
CREATE TRIGGER update_character_evolutions_updated_at
  BEFORE UPDATE ON public.character_evolutions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_player_stats_user_id ON public.player_stats(user_id);
CREATE INDEX idx_player_stats_pvp_rating ON public.player_stats(pvp_rating DESC);
CREATE INDEX idx_character_evolutions_user_id ON public.character_evolutions(user_id);
CREATE INDEX idx_milestones_user_id ON public.milestones(user_id);
CREATE INDEX idx_pvp_matches_player1 ON public.pvp_matches(player1_id);
CREATE INDEX idx_pvp_matches_player2 ON public.pvp_matches(player2_id);