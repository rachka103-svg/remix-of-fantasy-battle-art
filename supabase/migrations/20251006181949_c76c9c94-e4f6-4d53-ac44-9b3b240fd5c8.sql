-- Add favorite_character_id to profiles table
ALTER TABLE public.profiles 
ADD COLUMN favorite_character_id TEXT,
ADD COLUMN display_name TEXT,
ADD COLUMN avatar_url TEXT;

-- Update existing profiles with default values
UPDATE public.profiles 
SET display_name = COALESCE(username, 'Player')
WHERE display_name IS NULL;