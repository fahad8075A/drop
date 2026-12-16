import { z } from "zod";

export const generateStoreSchema = z.object({
  prompt: z.string().min(3, "Prompt must be at least 3 characters"),
  storeName: z.string().optional(),
  category: z.string().optional(),
  brandColors: z
    .object({
      primary: z.string().optional(),
      accent: z.string().optional(),
      background: z.string().optional(),
    })
    .optional(),
  typography: z
    .object({
      headingFont: z.string().optional(),
      bodyFont: z.string().optional(),
    })
    .optional(),
  storeId: z.string().optional(),
});

export const customizeStoreSchema = z.object({
  prompt: z.string().min(2, "Customization instruction is required"),
  currentConfig: z.record(z.any()),
  storeId: z.string().optional(),
  selectedSectionId: z.string().optional(),
});

export const saveStoreConfigSchema = z.object({
  configuration: z.record(z.any()),
  changeDescription: z.string().optional(),
});

