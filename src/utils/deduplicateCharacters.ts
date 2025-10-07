import { Character } from "@/types/character";
import { supabase } from "@/integrations/supabase/client";

/**
 * Detects duplicate character portraits and names in the character array
 */
export const findDuplicates = (characters: Character[]) => {
  const imageMap = new Map<string, Character[]>();
  const nameMap = new Map<string, Character[]>();
  
  characters.forEach(char => {
    // Track by image URL
    const existing = imageMap.get(char.image) || [];
    existing.push(char);
    imageMap.set(char.image, existing);
    
    // Track by name
    const nameExisting = nameMap.get(char.name) || [];
    nameExisting.push(char);
    nameMap.set(char.name, nameExisting);
  });
  
  const duplicateImages = Array.from(imageMap.entries())
    .filter(([_, chars]) => chars.length > 1)
    .flatMap(([_, chars]) => chars.slice(1)); // Keep first, mark rest as duplicates
    
  const duplicateNames = Array.from(nameMap.entries())
    .filter(([_, chars]) => chars.length > 1)
    .flatMap(([_, chars]) => chars.slice(1));
  
  return {
    duplicateImages,
    duplicateNames,
    hasDuplicates: duplicateImages.length > 0 || duplicateNames.length > 0
  };
};

/**
 * Generates a unique portrait variation for a character
 */
export const generateUniquePortrait = async (character: Character): Promise<string> => {
  try {
    const prompt = `Photorealistic portrait style with cinematic lighting, professional studio photography, detailed features, ultra high quality. ${character.class} named ${character.name} - ${character.personality}. Make them visually unique and distinct.`;
    
    const { data, error } = await supabase.functions.invoke('ai-asset-editor', {
      body: { 
        prompt,
        mode: "generate"
      }
    });
    
    if (error) throw error;
    
    return data.imageUrl;
  } catch (error) {
    console.error("Failed to generate unique portrait:", error);
    throw error;
  }
};

/**
 * Generates a unique name variation for a character
 */
export const generateUniqueName = (baseName: string, index: number): string => {
  const suffixes = ["the Great", "the Wise", "the Brave", "the Swift", "the Mighty", "the Bold", "Prime", "Elite", "Ascended"];
  return `${baseName} ${suffixes[index % suffixes.length]}`;
};

/**
 * Fixes all duplicate characters by regenerating portraits and adjusting names
 */
export const fixDuplicateCharacters = async (
  characters: Character[],
  onProgress?: (current: number, total: number, character: Character) => void
): Promise<Character[]> => {
  const { duplicateImages, duplicateNames } = findDuplicates(characters);
  const updatedCharacters = [...characters];
  
  // Fix duplicate portraits
  const imagesToFix = new Set(duplicateImages.map(c => c.id));
  let processed = 0;
  const total = imagesToFix.size;
  
  for (const charId of imagesToFix) {
    const index = updatedCharacters.findIndex(c => c.id === charId);
    if (index === -1) continue;
    
    const character = updatedCharacters[index];
    processed++;
    
    try {
      onProgress?.(processed, total, character);
      
      // Generate new unique portrait
      const newImage = await generateUniquePortrait(character);
      updatedCharacters[index] = {
        ...character,
        image: newImage
      };
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`Failed to fix portrait for ${character.name}:`, error);
    }
  }
  
  // Fix duplicate names
  const nameOccurrences = new Map<string, number>();
  for (let i = 0; i < updatedCharacters.length; i++) {
    const char = updatedCharacters[i];
    const count = nameOccurrences.get(char.name) || 0;
    
    if (count > 0) {
      // This is a duplicate name, modify it
      updatedCharacters[i] = {
        ...char,
        name: generateUniqueName(char.name, count),
        id: `${char.id}_variant_${count}`
      };
    }
    
    nameOccurrences.set(char.name, count + 1);
  }
  
  return updatedCharacters;
};
