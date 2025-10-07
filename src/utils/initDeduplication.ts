import { historicalCharacters } from "@/data/historicalCharacters";
import { findDuplicates, fixDuplicateCharacters } from "./deduplicateCharacters";

let isDeduplicating = false;
let deduplicationComplete = false;

export const initializeDeduplication = async () => {
  if (isDeduplicating || deduplicationComplete) {
    return;
  }

  isDeduplicating = true;

  try {
    const { duplicateImages, hasDuplicates } = findDuplicates(historicalCharacters);
    
    if (hasDuplicates) {
      console.log(`🔄 Found ${duplicateImages.length} duplicate portraits in base characters. Auto-fixing...`);
      
      // Fix duplicates and update the characters
      const fixed = await fixDuplicateCharacters(historicalCharacters);
      
      // Update the historical characters array in place
      historicalCharacters.length = 0;
      historicalCharacters.push(...fixed);
      
      console.log(`✅ Successfully fixed ${duplicateImages.length} duplicate portraits`);
      deduplicationComplete = true;
    } else {
      console.log(`✅ No duplicate portraits found in base characters`);
      deduplicationComplete = true;
    }
  } catch (error) {
    console.error("❌ Error during deduplication:", error);
  } finally {
    isDeduplicating = false;
  }
};

export const isDeduplicationComplete = () => deduplicationComplete;
