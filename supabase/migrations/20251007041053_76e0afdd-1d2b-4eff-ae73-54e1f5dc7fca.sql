-- Add tower_floor column to player_stats table
ALTER TABLE player_stats ADD COLUMN IF NOT EXISTS tower_floor integer DEFAULT 0;