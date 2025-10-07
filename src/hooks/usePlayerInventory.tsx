import { useState, useEffect } from "react";
import { Character } from "@/types/character";
import { historicalCharacters } from "@/data/historicalCharacters";

export interface PlayerInventory {
  ownedCards: Character[]; // All card instances including duplicates
  materials: { [key: string]: number };
  gems: number;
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
  };
};

export const usePlayerInventory = () => {
  const [inventory, setInventory] = useState<PlayerInventory>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ownedCards: parsed.ownedCards || [],
          materials: parsed.materials || {},
          gems: parsed.gems || 0,
        };
      } catch (e) {
        console.error("Failed to parse inventory", e);
        return getDefaultInventory();
      }
    }
    return getDefaultInventory();
  });

  // Save to localStorage whenever inventory changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory));
  }, [inventory]);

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
      if (cardIndex === -1) return prev;

      const updatedCards = [...prev.ownedCards];
      const card = { ...updatedCards[cardIndex] };
      
      // Add EXP and handle leveling using the 'experience' property
      const currentExp = card.experience || 0;
      const newExp = currentExp + exp;
      const expNeeded = (card.level || 1) * 100; // 100 exp per level
      
      if (newExp >= expNeeded && card.level < card.maxLevel) {
        // Level up
        card.level = (card.level || 1) + 1;
        card.experience = newExp - expNeeded;
        
        // Increase stats on level up
        const statIncrease = Math.floor(card.power * 0.1); // 10% stat increase per level
        card.power = card.power + statIncrease;
        if (card.stats) {
          card.stats.hp = Math.floor(card.stats.hp * 1.1);
          card.stats.attack = Math.floor(card.stats.attack * 1.1);
          card.stats.defense = Math.floor(card.stats.defense * 1.1);
          card.stats.speed = Math.floor(card.stats.speed * 1.05);
        }
      } else {
        card.experience = newExp;
      }
      
      updatedCards[cardIndex] = card;
      return { ...prev, ownedCards: updatedCards };
    });
  };

  const removeCard = (instanceId: string) => {
    setInventory(prev => ({
      ...prev,
      ownedCards: prev.ownedCards.filter(c => c.instanceId !== instanceId),
    }));
  };

  const evolveCard = (instanceId: string, fodderInstanceIds: string[]) => {
    setInventory(prev => {
      const cardIndex = prev.ownedCards.findIndex(c => c.instanceId === instanceId);
      if (cardIndex === -1) return prev;

      const updatedCards = [...prev.ownedCards];
      const card = { ...updatedCards[cardIndex] };
      
      // Each duplicate adds 1 star (max 10)
      const starsToAdd = fodderInstanceIds.length;
      card.stars = Math.min(10, (card.stars || 1) + starsToAdd);
      
      // Increase power based on stars
      const powerIncrease = Math.floor(card.power * 0.2 * starsToAdd); // 20% per star
      card.power = card.power + powerIncrease;
      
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
    addMaterials,
    removeMaterials,
    addGems,
    removeGems,
    addExpToCard,
    hasCard,
    getDuplicates,
  };
};
