// src/lib/constants.ts

const rawMaxArtworks = process.env.NEXT_PUBLIC_MAX_ARTWORKS;
export const MAX_ARTWORKS = rawMaxArtworks && !isNaN(parseInt(rawMaxArtworks, 10))
  ? parseInt(rawMaxArtworks, 10)
  : 10;

export const ADMIN_DISCORD_IDS = process.env.ADMIN_DISCORD_IDS
  ? process.env.ADMIN_DISCORD_IDS.split(",")
  : [];

export const PER_PAGE = 4;
export const HOME_PER_PAGE = 4;