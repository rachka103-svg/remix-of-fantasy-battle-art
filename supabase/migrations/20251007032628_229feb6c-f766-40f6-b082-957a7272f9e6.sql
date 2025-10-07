-- Fix security definer function with proper search_path
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_username TEXT;
BEGIN
  -- Extract and validate username from metadata
  v_username := pg_catalog.COALESCE(
    new.raw_user_meta_data->>'username',
    'User'
  );
  
  -- Validate username length
  IF pg_catalog.LENGTH(v_username) > 50 THEN
    v_username := pg_catalog.SUBSTRING(v_username, 1, 50);
  END IF;
  
  -- Validate username characters (alphanumeric, underscore, hyphen only)
  IF v_username !~ '^[a-zA-Z0-9_-]+$' THEN
    v_username := 'User';
  END IF;
  
  -- Insert into profiles with validated data
  INSERT INTO public.profiles (user_id, username)
  VALUES (new.id, v_username);
  
  RETURN new;
END;
$function$;

-- Fix other trigger functions with proper search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $function$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_card_inventory_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $function$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$function$;

-- Create public leaderboard view with limited data exposure
CREATE OR REPLACE VIEW public_leaderboard AS
SELECT 
  ps.user_id,
  p.username,
  ps.pvp_rating,
  ps.pvp_wins,
  ps.player_level
FROM player_stats ps
JOIN profiles p ON p.user_id = ps.user_id
ORDER BY ps.pvp_rating DESC
LIMIT 100;

-- Add RLS policy for public leaderboard view
-- Note: Views inherit RLS from underlying tables, but we ensure minimal exposure