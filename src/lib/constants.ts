// src/lib/constants.ts

const rawMaxArtworks = process.env.NEXT_PUBLIC_MAX_ARTWORKS;
export const MAX_ARTWORKS = rawMaxArtworks && !isNaN(parseInt(rawMaxArtworks, 10))
  ? parseInt(rawMaxArtworks, 10)
  : 10;

export const ADMIN_DISCORD_IDS = process.env.ADMIN_DISCORD_IDS
  ? process.env.ADMIN_DISCORD_IDS.split(",")
  : [];
export const SEISMIC_GUILD_ID = process.env.SEISMIC_GUILD_ID;
export const MAGNITUDE_1_ROLE_ID = process.env.MAGNITUDE_1_ROLE_ID;
export const MAGNITUDE_2_ROLE_ID = process.env.MAGNITUDE_2_ROLE_ID;
export const MAGNITUDE_3_ROLE_ID = process.env.MAGNITUDE_3_ROLE_ID;
export const MAGNITUDE_4_ROLE_ID = process.env.MAGNITUDE_4_ROLE_ID;
export const MAGNITUDE_5_ROLE_ID = process.env.MAGNITUDE_5_ROLE_ID;
export const MAGNITUDE_6_ROLE_ID = process.env.MAGNITUDE_6_ROLE_ID;
export const MAGNITUDE_7_ROLE_ID = process.env.MAGNITUDE_7_ROLE_ID;
export const MAGNITUDE_8_ROLE_ID = process.env.MAGNITUDE_8_ROLE_ID;
export const MAGNITUDE_9_ROLE_ID = process.env.MAGNITUDE_9_ROLE_ID;
export const LEADERS_ROLE_ID = process.env.LEADERS_ROLE_ID;
export const MODS_ROLE_ID = process.env.LEADERS_ROLE_ID;

export const PER_PAGE = 4;

export const HOME_PER_PAGE = parseInt(process.env.HOME_PER_PAGE || "10", 10);
export const ADMIN_PER_PAGE = parseInt(process.env.ADMIN_PER_PAGE || "10", 10);