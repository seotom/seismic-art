export const MAX_ARTWORKS = 10;
export const ADMIN_DISCORD_IDS = process.env.ADMIN_DISCORD_IDS
? process.env.ADMIN_DISCORD_IDS.split(",")
: [];

export const PER_PAGE = 4; // Для админки
export const HOME_PER_PAGE = 4; // Для главной страницы