import { historicalCharacters } from "@/data/historicalCharacters";
import { supabase } from "@/integrations/supabase/client";

const REFERENCE_STYLE = "Ultra photorealistic portrait in the style of professional studio photography with cinematic lighting. Highly detailed facial features, authentic historical costume and jewelry, realistic skin texture, dramatic depth of field, bokeh background. Professional color grading, 8K quality, museum-quality historical accuracy.";

// Store updated portraits in localStorage
const PORTRAITS_STORAGE_KEY = "regenerated_portraits";

export const getRegeneratedPortrait = (characterId: string): string | null => {
  const stored = localStorage.getItem(PORTRAITS_STORAGE_KEY);
  if (!stored) return null;
  
  try {
    const portraits = JSON.parse(stored);
    return portraits[characterId] || null;
  } catch {
    return null;
  }
};

export const saveRegeneratedPortrait = (characterId: string, imageUrl: string) => {
  const stored = localStorage.getItem(PORTRAITS_STORAGE_KEY);
  const portraits = stored ? JSON.parse(stored) : {};
  portraits[characterId] = imageUrl;
  localStorage.setItem(PORTRAITS_STORAGE_KEY, JSON.stringify(portraits));
};

export const regenerateAllPortraits = async (
  onProgress?: (current: number, total: number, characterName: string) => void,
  onComplete?: (updatedCharacters: Map<string, string>) => void
) => {
  const excludeIds = new Set(['cleopatra', 'wu-zetian']); // Keep reference portraits
  const charactersToUpdate = historicalCharacters.filter(char => !excludeIds.has(char.id));
  
  const updatedPortraits = new Map<string, string>();
  let processed = 0;
  const total = charactersToUpdate.length;
  
  for (const character of charactersToUpdate) {
    try {
      processed++;
      onProgress?.(processed, total, character.name);
      
      const prompt = `${REFERENCE_STYLE} Portrait of ${character.name}, ${character.class} - ${character.personality}. ${character.element} element themed colors in costume and lighting. Role: ${character.role}.`;
      
      const { data, error } = await supabase.functions.invoke('ai-asset-editor', {
        body: { 
          prompt,
          mode: "generate"
        }
      });
      
      if (error) throw error;
      if (!data?.imageUrl) throw new Error('No image URL returned');
      
      // Save to localStorage
      saveRegeneratedPortrait(character.id, data.imageUrl);
      updatedPortraits.set(character.id, data.imageUrl);
      
      // Rate limit protection: 1 request per second
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      console.error(`Failed to regenerate portrait for ${character.name}:`, error);
      // Continue with next character instead of stopping
    }
  }
  
  onComplete?.(updatedPortraits);
  return updatedPortraits;
};
