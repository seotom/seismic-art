// src/lib/validation.ts
// Схемы валидации для API endpoints с использованием Zod

import { z } from "zod";

// Валидация ID арта
export const artworkIdSchema = z
  .union([z.string(), z.number()])
  .transform((val) => {
    const num = typeof val === "string" ? parseInt(val, 10) : val;
    if (isNaN(num) || num <= 0) {
      throw new Error("Artwork ID must be a positive integer");
    }
    return num;
  });

// Валидация для голосования
export const voteArtworkSchema = z.object({
  artworkId: artworkIdSchema,
});

// Валидация для загрузки арта
export const uploadArtworkSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be less than 200 characters")
    .trim(),
  description: z
    .string()
    .max(2000, "Description must be less than 2000 characters")
    .optional()
    .default(""),
  discord_username: z
    .string()
    .min(1, "Discord username is required")
    .max(100, "Discord username must be less than 100 characters")
    .trim(),
  x_post_url: z
    .string()
    .max(500, "URL must be less than 500 characters")
    .refine((url) => {
      if (!url) return true; // null/undefined разрешены
      try {
        const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
        // Разрешаем только http/https
        if (!['http:', 'https:'].includes(parsed.protocol)) return false;
        // Разрешаем только x.com и twitter.com
        const hostname = parsed.hostname.toLowerCase();
        const allowedDomains = ['x.com', 'twitter.com', 'www.x.com', 'www.twitter.com'];
        return allowedDomains.some(domain => hostname === domain);
      } catch {
        return false;
      }
    }, "URL must be a valid X/Twitter link (x.com or twitter.com)")
    .optional()
    .nullable(),
});

// Валидация для обновления арта
export const updateArtworkSchema = z.object({
  id: artworkIdSchema,
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be less than 200 characters")
    .trim(),
  description: z
    .string()
    .max(2000, "Description must be less than 2000 characters")
    .optional()
    .default(""),
  username: z
    .string()
    .min(1, "Username is required")
    .max(100, "Username must be less than 100 characters")
    .trim(),
  xPostUrl: z
    .string()
    .max(500, "URL must be less than 500 characters")
    .refine((url) => {
      if (!url) return true; // null/undefined разрешены
      try {
        // Проверяем, что URL валидный
        let urlToCheck = url.trim();
        if (!urlToCheck.match(/^https?:\/\//i)) {
          urlToCheck = `https://${urlToCheck}`;
        }
        const parsed = new URL(urlToCheck);
        
        // Разрешаем только http/https
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          return false;
        }
        
        // Разрешаем только x.com и twitter.com
        const allowedDomains = ['x.com', 'twitter.com', 'www.x.com', 'www.twitter.com'];
        const hostname = parsed.hostname.toLowerCase();
        return allowedDomains.some(domain => 
          hostname === domain || hostname.endsWith(`.${domain}`)
        );
      } catch {
        return false;
      }
    }, "URL must be a valid X.com or Twitter.com link")
    .optional()
    .nullable(),
});

// Валидация для управления артами (approve/delete)
export const manageArtworkSchema = z.object({
  id: z.union([
    artworkIdSchema,
    z.array(artworkIdSchema),
  ]).transform((val) => {
    return Array.isArray(val) ? val : [val];
  }),
});

// Валидация для поиска
export const searchSchema = z.object({
  search: z
    .string()
    .max(100, "Search term must be less than 100 characters")
    .optional()
    .default(""),
  offset: z
    .union([z.string(), z.number()])
    .transform((val) => {
      const num = typeof val === "string" ? parseInt(val, 10) : val;
      return isNaN(num) || num < 0 ? 0 : num;
    })
    .optional()
    .default(0),
  limit: z
    .union([z.string(), z.number()])
    .transform((val) => {
      const num = typeof val === "string" ? parseInt(val, 10) : val;
      return isNaN(num) || num <= 0 || num > 100 ? 10 : num;
    })
    .optional()
    .default(10),
  filter: z
    .enum(["all", "approved", "hidden", "pending", "legends"])
    .optional()
    .default("all"),
});

// Валидация для feedback
export const feedbackSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters")
    .trim(),
  discordX: z
    .string()
    .min(1, "Discord/X username is required")
    .max(100, "Discord/X username must be less than 100 characters")
    .trim(),
  message: z
    .string()
    .min(1, "Message is required")
    .max(2000, "Message must be less than 2000 characters")
    .trim(),
});

// Вспомогательная функция для валидации
export function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: string } {
  try {
    const validated = schema.parse(data);
    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const firstError = error.errors[0];
      return {
        success: false,
        error: firstError?.message || "Validation failed",
      };
    }
    return { success: false, error: "Validation failed" };
  }
}

