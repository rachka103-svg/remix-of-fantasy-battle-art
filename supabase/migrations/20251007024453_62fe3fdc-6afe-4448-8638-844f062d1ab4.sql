-- Enable realtime for card_inventory table
ALTER TABLE public.card_inventory REPLICA IDENTITY FULL;

-- Add card_inventory to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.card_inventory;