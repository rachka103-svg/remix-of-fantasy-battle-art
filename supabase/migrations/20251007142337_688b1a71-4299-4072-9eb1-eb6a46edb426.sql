-- Fix handle_new_user function to properly handle text types
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_username TEXT;
BEGIN
  -- Extract and validate username from metadata
  v_username := COALESCE(
    new.raw_user_meta_data->>'username',
    'User'::TEXT
  );
  
  -- Validate username length
  IF LENGTH(v_username) > 50 THEN
    v_username := SUBSTRING(v_username, 1, 50);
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
$$;