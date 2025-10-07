-- Add player level and experience to player_stats table
ALTER TABLE public.player_stats
ADD COLUMN IF NOT EXISTS player_level integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS player_exp integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS player_exp_to_next_level integer DEFAULT 100;

-- Create a table to store individual card progress
CREATE TABLE IF NOT EXISTS public.card_inventory (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_id text NOT NULL,
  instance_id text NOT NULL UNIQUE,
  level integer DEFAULT 1,
  experience integer DEFAULT 0,
  stars integer DEFAULT 1,
  power integer NOT NULL,
  stats jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.card_inventory ENABLE ROW LEVEL SECURITY;

-- Create policies for card_inventory
CREATE POLICY "Users can view their own cards"
ON public.card_inventory
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cards"
ON public.card_inventory
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cards"
ON public.card_inventory
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own cards"
ON public.card_inventory
FOR DELETE
USING (auth.uid() = user_id);

-- Create function to update card updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_card_inventory_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_card_inventory_updated_at
BEFORE UPDATE ON public.card_inventory
FOR EACH ROW
EXECUTE FUNCTION public.update_card_inventory_updated_at();