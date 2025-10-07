-- Create comprehensive game progress table
CREATE TABLE IF NOT EXISTS public.game_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  level INTEGER DEFAULT 1,
  score INTEGER DEFAULT 0,
  inventory JSONB DEFAULT '[]'::jsonb,
  position JSONB DEFAULT '{}'::jsonb,
  settings JSONB DEFAULT '{"sound": true, "vibration": false}'::jsonb,
  current_team JSONB DEFAULT '[]'::jsonb,
  last_saved TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.game_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own progress"
  ON public.game_progress
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress"
  ON public.game_progress
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress"
  ON public.game_progress
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Update timestamp trigger
CREATE TRIGGER update_game_progress_updated_at
  BEFORE UPDATE ON public.game_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();