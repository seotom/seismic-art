// src/lib/url-sanitizer.ts
// Утилита для безопасной санитизации и валидации URL

/**
 * Безопасно санитизирует URL для использования в href атрибутах
 * Разрешает только http/https протоколы и указанные домены
 */
export function sanitizeUrl(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') {
    return null;
  }

  try {
    // Если URL не содержит протокол, добавляем https://
    let urlToParse = url.trim();
    if (!urlToParse.match(/^https?:\/\//i)) {
      urlToParse = `https://${urlToParse}`;
    }

    const parsed = new URL(urlToParse);

    // Разрешаем только http/https протоколы
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }

    // Разрешаем только x.com и twitter.com домены
    const allowedDomains = [
      'x.com',
      'twitter.com',
      'www.x.com',
      'www.twitter.com',
    ];

    const hostname = parsed.hostname.toLowerCase();
    const isAllowedDomain = allowedDomains.some(domain => 
      hostname === domain || hostname.endsWith(`.${domain}`)
    );

    if (!isAllowedDomain) {
      return null;
    }

    // Возвращаем безопасный URL
    return parsed.toString();
  } catch (error) {
    // Если URL невалидный, возвращаем null
    return null;
  }
}

/**
 * Извлекает handle из X/Twitter URL безопасным способом
 */
export function extractXHandle(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') {
    return null;
  }

  try {
    // Сначала санитизируем URL
    const sanitized = sanitizeUrl(url);
    if (!sanitized) {
      return null;
    }

    // Извлекаем handle из пути
    const parsed = new URL(sanitized);
    const pathParts = parsed.pathname.split('/').filter(Boolean);
    
    if (pathParts.length > 0) {
      const handle = pathParts[0];
      // Проверяем, что handle содержит только допустимые символы
      if (/^[a-zA-Z0-9_]+$/.test(handle)) {
        return handle;
      }
    }

    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Создаёт безопасный профиль URL для X/Twitter
 */
export function createXProfileUrl(handle: string | null | undefined): string | null {
  if (!handle || typeof handle !== 'string') {
    return null;
  }

  // Проверяем, что handle содержит только допустимые символы
  if (!/^[a-zA-Z0-9_]+$/.test(handle)) {
    return null;
  }

  return `https://x.com/${handle}`;
}
