// srs/lib/constants.ts

export const MAX_ARTWORKS = process.env.MAX_ARTWORKS
  ? parseInt(process.env.MAX_ARTWORKS, 10)
  : 10; // Значение по умолчанию, если .env не задан

export const ADMIN_DISCORD_IDS = process.env.ADMIN_DISCORD_IDS
? process.env.ADMIN_DISCORD_IDS.split(",")
: [];

export const PER_PAGE = 4; // Для админки
export const HOME_PER_PAGE = 4; // Для главной страницы