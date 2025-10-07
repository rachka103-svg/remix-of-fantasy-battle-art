import { useState, useEffect } from "react";
import { Character } from "@/types/character";
import { historicalCharacters } from "@/data/historicalCharacters";

export interface PlayerInventory {
  ownedCards: Character[];
  materials: { [key: string]: number };
  gems: number;
}

const STORAGE_KEY = "playerInventory";

const getDefaultInventory = (): PlayerInventory => ({
  ownedCards: historicalCharacters.slice(0, 20), // Start with first 20 characters
  materials: {
    "Gold Coins": 1000,
    "Enhancement Stones": 50,
    "Skill Books": 5,
  },
  gems: 500,
});

export const usePlayerInventory = () => {
  const [inventory, setInventory] = useState<PlayerInventory>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Reconstruct Character objects from IDs
        const ownedCards = parsed.ownedCardIds?.map((id: string) => 
          historicalCharacters.find(c => c.id === id)
        ).filter(Boolean) as Character[] || [];
        
        return {
          ownedCards,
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
    const toSave = {
      ownedCardIds: inventory.ownedCards.map(c => c.id),
      materials: inventory.materials,
      gems: inventory.gems,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  }, [inventory]);

  const addCard = (character: Character) => {
    setInventory(prev => {
      if (prev.ownedCards.find(c => c.id === character.id)) {
        return prev; // Already owned
      }
      return {
        ...prev,
        ownedCards: [...prev.ownedCards, character],
      };
    });
  };

  const addExpToCard = (cardId: string, exp: number) => {
    setInventory(prev => {
      const cardIndex = prev.ownedCards.findIndex(c => c.id === cardId);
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

  const removeCard = (characterId: string) => {
    setInventory(prev => ({
      ...prev,
      ownedCards: prev.ownedCards.filter(c => c.id !== characterId),
    }));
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

  return {
    inventory,
    addCard,
    removeCard,
    addMaterials,
    removeMaterials,
    addGems,
    removeGems,
    addExpToCard,
    hasCard,
  };
};
