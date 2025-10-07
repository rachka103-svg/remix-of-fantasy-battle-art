-- Drop and recreate public_leaderboard view without SECURITY DEFINER
DROP VIEW IF EXISTS public_leaderboard;

-- Create view without SECURITY DEFINER (uses invoker's permissions)
CREATE VIEW public_leaderboard WITH (security_invoker=on) AS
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