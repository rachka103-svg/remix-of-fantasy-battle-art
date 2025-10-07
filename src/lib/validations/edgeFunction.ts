import { z } from "zod";

// AI Asset Editor validation
export const aiAssetEditorSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(1, { message: "Prompt is required" })
    .max(2000, { message: "Prompt must be less than 2000 characters" }),
  mode: z.union([z.literal("generate"), z.literal("edit")]),
  imageUrl: z.string().url().optional(),
});

// Player Guide validation
export const playerGuideSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, { message: "Message is required" })
    .max(1000, { message: "Message must be less than 1000 characters" }),
});

// Generate Campaign validation
export const generateCampaignSchema = z.object({
  playerLevel: z
    .number()
    .int()
    .min(1, { message: "Player level must be at least 1" })
    .max(100, { message: "Player level cannot exceed 100" }),
  difficulty: z.union([
    z.literal("easy"), 
    z.literal("normal"), 
    z.literal("hard"), 
    z.literal("nightmare")
  ]).optional(),
});

// Generate Events validation
export const generateEventsSchema = z.object({
  eventType: z
    .string()
    .trim()
    .min(1, { message: "Event type is required" })
    .max(50, { message: "Event type must be less than 50 characters" }),
  duration: z
    .number()
    .int()
    .min(1, { message: "Duration must be at least 1 hour" })
    .max(168, { message: "Duration cannot exceed 168 hours (1 week)" })
    .optional(),
});

export type AIAssetEditorInput = z.infer<typeof aiAssetEditorSchema>;
export type PlayerGuideInput = z.infer<typeof playerGuideSchema>;
export type GenerateCampaignInput = z.infer<typeof generateCampaignSchema>;
export type GenerateEventsInput = z.infer<typeof generateEventsSchema>;
