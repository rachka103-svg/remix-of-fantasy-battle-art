import { useState, useEffect } from "react";
import { Character } from "@/types/character";
import { historicalCharacters } from "@/data/historicalCharacters";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAutoSave } from "./useAutoSave";

export interface PlayerInventory {
  ownedCards: Character[]; // All card instances including duplicates
  materials: { [key: string]: number };
  gems: number;
  playerLevel: number;
  playerExp: number;
  playerExpToNextLevel: number;
}

// Generate unique instance ID
const generateInstanceId = () => `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

const STORAGE_KEY = "playerInventory";

const getDefaultInventory = (): PlayerInventory => {
  // Give each starting card a unique instance
  const startingCards = historicalCharacters.slice(0, 20).map(char => ({
    ...char,
    instanceId: generateInstanceId(),
    stars: 1, // Start with 1 star
  }));
  
  return {
    ownedCards: startingCards,
    materials: {
      "Gold Coins": 1000,
      "Enhancement Stones": 50,
      "Skill Books": 5,
    },
    gems: 500,
    playerLevel: 1,
    playerExp: 0,
    playerExpToNextLevel: 100,
  };
};

export const usePlayerInventory = () => {
  const { saveProgress } = useAutoSave({
    onSaveError: (error) => console.error("Auto-save error:", error),
  });

  const [inventory, setInventory] = useState<PlayerInventory>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ownedCards: parsed.ownedCards || [],
          materials: parsed.materials || {},
          gems: parsed.gems || 0,
          playerLevel: parsed.playerLevel || 1,
          playerExp: parsed.playerExp || 0,
          playerExpToNextLevel: parsed.playerExpToNextLevel || 100,
        };
      } catch (e) {
        console.error("Failed to parse inventory", e);
        return getDefaultInventory();
      }
    }
    return getDefaultInventory();
  });

  // Auto-save to localStorage and database on every inventory change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory));
    
    // Immediate save to database (no debounce to prevent data loss)
    const saveData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await saveToDatabase(user.id);
      }
    };
    
    saveData();

    // Broadcast changes to other tabs via localStorage event
    window.dispatchEvent(new Event('inventory-updated'));
  }, [inventory]);

  // Load from database on mount if authenticated AND set up realtime sync
  useEffect(() => {
    const loadFromDb = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await syncWithDatabase(user.id);
      }
    };
    
    loadFromDb();

    // Listen for changes from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setInventory(parsed);
        } catch (error) {
          console.error("Failed to parse storage update:", error);
        }
      }
    };

    // Listen for custom inventory-updated events
    const handleInventoryUpdate = () => {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setInventory(parsed);
        } catch (error) {
          console.error("Failed to parse inventory update:", error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('inventory-updated', handleInventoryUpdate);

    // Set up Supabase realtime subscription for card_inventory
    const channel = supabase
      .channel('card_inventory_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'card_inventory',
        },
        async (payload) => {
          console.log('Card inventory changed:', payload);
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await syncWithDatabase(user.id);
          }
        }
      )
      .subscribe();

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('inventory-updated', handleInventoryUpdate);
      supabase.removeChannel(channel);
    };
  }, []);

  const syncWithDatabase = async (userId: string) => {
    try {
      // Load player stats
      const { data: stats } = await supabase
        .from("player_stats")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (stats) {
        setInventory(prev => ({
          ...prev,
          playerLevel: stats.player_level || 1,
          playerExp: stats.player_exp || 0,
          playerExpToNextLevel: stats.player_exp_to_next_level || 100,
          gems: stats.total_gems || prev.gems,
        }));
      }

      // Load card inventory - rebuild entire collection from database
      const { data: cards } = await supabase
        .from("card_inventory")
        .select("*")
        .eq("user_id", userId);

      if (cards && cards.length > 0) {
        // Rebuild cards from database
        const dbCards = cards.map(dbCard => {
          const baseChar = historicalCharacters.find(c => c.id === dbCard.card_id);
          if (!baseChar) return null;
          
          return {
            ...baseChar,
            instanceId: dbCard.instance_id,
            level: dbCard.level,
            experience: dbCard.experience,
            stars: dbCard.stars,
            power: dbCard.power,
            stats: dbCard.stats as any,
          };
        }).filter(Boolean) as Character[];
        
        setInventory(prev => ({
          ...prev,
          ownedCards: dbCards,
        }));
      }
    } catch (error) {
      console.error("Error syncing with database:", error);
    }
  };

  const saveToDatabase = async (userId: string) => {
    try {
      // Save player stats with proper upsert to avoid duplicate key errors
      const { error: statsError } = await supabase
        .from("player_stats")
        .upsert({
          user_id: userId,
          player_level: inventory.playerLevel,
          player_exp: inventory.playerExp,
          player_exp_to_next_level: inventory.playerExpToNextLevel,
          total_gems: inventory.gems,
        }, {
          onConflict: 'user_id'
        });

      if (statsError) throw statsError;

      // Delete all existing cards for this user first to avoid duplicates
      await supabase
        .from("card_inventory")
        .delete()
        .eq("user_id", userId);

      // Save each card with proper batch insert
      if (inventory.ownedCards.length > 0) {
        const cardsToInsert = inventory.ownedCards
          .filter(card => card.instanceId)
          .map(card => ({
            user_id: userId,
            card_id: card.id,
            instance_id: card.instanceId!,
            level: card.level,
            experience: card.experience,
            stars: card.stars,
            power: card.power,
            stats: card.stats,
          }));

        const { error: cardsError } = await supabase
          .from("card_inventory")
          .insert(cardsToInsert);

        if (cardsError) throw cardsError;
      }

      // Auto-save to game_progress for comprehensive tracking (with server context)
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (currentUser) {
        const selectedServerId = localStorage.getItem(`selected_server_${currentUser.id}`);
        if (selectedServerId) {
          await saveProgress({
            level: inventory.playerLevel,
            score: inventory.playerExp,
            inventory: inventory.ownedCards.map(c => c.id),
            settings: { gems: inventory.gems },
            current_team: [],
          });
        }
      }

    } catch (error) {
      console.error("Error saving to database:", error);
    }
  };

  const addCard = (character: Character) => {
    setInventory(prev => {
      // Always add as new instance (even if duplicate)
      const newCard = {
        ...character,
        instanceId: generateInstanceId(),
        stars: character.stars || 1,
      };
      return {
        ...prev,
        ownedCards: [...prev.ownedCards, newCard],
      };
    });
  };

  const addExpToCard = (instanceId: string, exp: number) => {
    setInventory(prev => {
      const cardIndex = prev.ownedCards.findIndex(c => c.instanceId === instanceId);
      if (cardIndex === -1) {
        console.error(`Invalid character instance: ${instanceId} not found in inventory`);
        return prev;
      }

      const updatedCards = [...prev.ownedCards];
      const card = { ...updatedCards[cardIndex] };
      
      // Add EXP and handle leveling
      const currentExp = card.experience || 0;
      const newExp = currentExp + exp;
      const expNeeded = (card.level || 1) * 100;
      
      if (newExp >= expNeeded && card.level < card.maxLevel) {
        // Level up - PERMANENT stat increases
        card.level = (card.level || 1) + 1;
        card.experience = newExp - expNeeded;
        
        const statIncrease = Math.floor(card.power * 0.1);
        card.power = card.power + statIncrease;
        if (card.stats) {
          card.stats.hp = Math.floor(card.stats.hp * 1.1);
          card.stats.attack = Math.floor(card.stats.attack * 1.1);
          card.stats.defense = Math.floor(card.stats.defense * 1.1);
          card.stats.speed = Math.floor(card.stats.speed * 1.05);
        }
        
        toast.success(`${card.name} leveled up to ${card.level}! All stats increased!`, {
          duration: 4000,
        });
      } else {
        card.experience = newExp;
      }
      
      updatedCards[cardIndex] = card;
      return { ...prev, ownedCards: updatedCards };
    });
  };

  const enhanceCard = (instanceId: string) => {
    setInventory(prev => {
      const cardIndex = prev.ownedCards.findIndex(c => c.instanceId === instanceId);
      if (cardIndex === -1) return prev;

      const updatedCards = [...prev.ownedCards];
      const card = { ...updatedCards[cardIndex] };
      
      // 10% PERMANENT stat increase from enhancement
      const multiplier = 1.1;
      card.power = Math.floor(card.power * multiplier);
      if (card.stats) {
        card.stats.hp = Math.floor(card.stats.hp * multiplier);
        card.stats.attack = Math.floor(card.stats.attack * multiplier);
        card.stats.defense = Math.floor(card.stats.defense * multiplier);
        card.stats.speed = Math.floor(card.stats.speed * multiplier);
      }
      
      updatedCards[cardIndex] = card;
      
      // Deduct materials
      const newMaterials = { ...prev.materials };
      newMaterials["Enhancement Stones"] = Math.max(0, (newMaterials["Enhancement Stones"] || 0) - 3);
      newMaterials["Gold Coins"] = Math.max(0, (newMaterials["Gold Coins"] || 0) - 300);
      
      return { ...prev, ownedCards: updatedCards, materials: newMaterials };
    });
  };

  const addExpToPlayer = (exp: number) => {
    setInventory(prev => {
      let newExp = prev.playerExp + exp;
      let newLevel = prev.playerLevel;
      let expToNext = prev.playerExpToNextLevel;

      // Check for level ups
      while (newExp >= expToNext && newLevel < 999) {
        newExp -= expToNext;
        newLevel++;
        expToNext = Math.floor(100 * Math.pow(1.15, newLevel - 1)); // Exponential scaling

        toast.success(`🎉 Player Level Up! Now Level ${newLevel}!`);
      }

      return {
        ...prev,
        playerLevel: newLevel,
        playerExp: newExp,
        playerExpToNextLevel: expToNext,
      };
    });
  };

  const removeCard = (cardId: string, instanceId?: string) => {
    setInventory(prev => ({
      ...prev,
      ownedCards: instanceId 
        ? prev.ownedCards.filter(c => c.instanceId !== instanceId)
        : prev.ownedCards.filter((c, idx) => 
            // Remove first instance of this card ID
            idx !== prev.ownedCards.findIndex(card => card.id === cardId)
          ),
    }));
  };

  const evolveCard = (instanceId: string, fodderInstanceIds: string[]) => {
    setInventory(prev => {
      const cardIndex = prev.ownedCards.findIndex(c => c.instanceId === instanceId);
      if (cardIndex === -1) return prev;

      const updatedCards = [...prev.ownedCards];
      const card = { ...updatedCards[cardIndex] };
      
      // Each duplicate adds 1 star (max 10) - PERMANENT
      const starsToAdd = fodderInstanceIds.length;
      card.stars = Math.min(10, (card.stars || 1) + starsToAdd);
      
      // 20% PERMANENT power increase per star
      const multiplier = 1 + (0.2 * starsToAdd);
      card.power = Math.floor(card.power * multiplier);
      
      // Also increase other stats
      if (card.stats) {
        card.stats.hp = Math.floor(card.stats.hp * multiplier);
        card.stats.attack = Math.floor(card.stats.attack * multiplier);
        card.stats.defense = Math.floor(card.stats.defense * multiplier);
        card.stats.speed = Math.floor(card.stats.speed * (1 + 0.1 * starsToAdd));
      }
      
      updatedCards[cardIndex] = card;
      
      // Remove fodder cards
      const filteredCards = updatedCards.filter(c => !fodderInstanceIds.includes(c.instanceId!));
      
      return { ...prev, ownedCards: filteredCards };
    });
  };

  const addMaterials = (materials: { [key: string]: number }) => {
    setInventory(prev => {
      const newMaterials = { ...prev.materials };
      Object.entries(materials).forEach(([key, value]) => {
        newMaterials[key] = (newMaterials[key] || 0) + value;
      });
      return { ...prev, materials: newMaterials };
    });
  };

  const removeMaterials = (materials: { [key: string]: number }) => {
    setInventory(prev => {
      const newMaterials = { ...prev.materials };
      Object.entries(materials).forEach(([key, value]) => {
        newMaterials[key] = Math.max(0, (newMaterials[key] || 0) - value);
      });
      return { ...prev, materials: newMaterials };
    });
  };

  const addGems = (amount: number) => {
    setInventory(prev => ({
      ...prev,
      gems: prev.gems + amount,
    }));
  };

  const removeGems = (amount: number) => {
    setInventory(prev => ({
      ...prev,
      gems: Math.max(0, prev.gems - amount),
    }));
  };

  const hasCard = (characterId: string) => {
    return inventory.ownedCards.some(c => c.id === characterId);
  };

  const getDuplicates = (cardId: string) => {
    return inventory.ownedCards.filter(c => c.id === cardId);
  };

  return {
    inventory,
    addCard,
    removeCard,
    evolveCard,
    enhanceCard,
    addMaterials,
    removeMaterials,
    addGems,
    removeGems,
    addExpToCard,
    addExpToPlayer,
    hasCard,
    getDuplicates,
  };
};