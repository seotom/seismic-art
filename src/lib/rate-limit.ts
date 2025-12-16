// src/lib/rate-limit.ts
// Простой in-memory rate limiter для защиты API endpoints

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

// Очистка старых записей каждые 5 минут
setInterval(() => {
  const now = Date.now();
  for (const key in store) {
    if (store[key].resetTime < now) {
      delete store[key];
    }
  }
}, 5 * 60 * 1000);

export interface RateLimitOptions {
  windowMs: number; // Время окна в миллисекундах
  maxRequests: number; // Максимальное количество запросов
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
}

/**
 * Проверяет rate limit для идентификатора
 * @param identifier - Уникальный идентификатор (IP, user ID, etc.)
 * @param options - Опции rate limiting
 * @returns Результат проверки
 */
export function checkRateLimit(
  identifier: string,
  options: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  const key = identifier;
  const record = store[key];

  // Если записи нет или время истекло, создаём новую
  if (!record || record.resetTime < now) {
    store[key] = {
      count: 1,
      resetTime: now + options.windowMs,
    };
    return {
      success: true,
      remaining: options.maxRequests - 1,
      resetTime: now + options.windowMs,
    };
  }

  // Если лимит превышен
  if (record.count >= options.maxRequests) {
    const retryAfter = Math.ceil((record.resetTime - now) / 1000);
    return {
      success: false,
      remaining: 0,
      resetTime: record.resetTime,
      retryAfter,
    };
  }

  // Увеличиваем счётчик
  record.count++;
  return {
    success: true,
    remaining: options.maxRequests - record.count,
    resetTime: record.resetTime,
  };
}

/**
 * Получает IP адрес из запроса
 */
export function getClientIdentifier(request: Request): string {
  // Пытаемся получить IP из заголовков (для прокси/load balancer)
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }

  // Fallback на заголовок host (не идеально, но лучше чем ничего)
  return request.headers.get("host") || "unknown";
}

/**
 * Получает идентификатор пользователя из cookies (для более точного rate limiting)
 */
export function getUserIdentifier(request: Request): string | null {
  const cookies = request.headers.get("cookie");
  if (!cookies) return null;
  
  const discordId = cookies
    .split("; ")
    .find((row) => row.startsWith("discord_id="))
    ?.split("=")[1];
  
  return discordId || null;
}

/**
 * Создаёт middleware для rate limiting
 */
export function createRateLimitMiddleware(options: RateLimitOptions) {
  return async (request: Request): Promise<Response | null> => {
    // Пытаемся использовать user ID, если доступен, иначе IP
    const userIdentifier = getUserIdentifier(request);
    const identifier = userIdentifier || getClientIdentifier(request);
    
    const result = checkRateLimit(identifier, options);
    
    if (!result.success) {
      return new Response(
        JSON.stringify({
          error: "Too many requests",
          message: `Rate limit exceeded. Please try again in ${result.retryAfter} seconds.`,
          retryAfter: result.retryAfter,
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(result.retryAfter || 60),
            "X-RateLimit-Limit": String(options.maxRequests),
            "X-RateLimit-Remaining": String(result.remaining),
            "X-RateLimit-Reset": String(result.resetTime),
          },
        }
      );
    }
    
    return null; // Продолжаем обработку запроса
  };
}

// Предустановленные конфигурации для разных типов endpoints
export const rateLimitConfigs = {
  // Строгий лимит для авторизации
  auth: {
    windowMs: 15 * 60 * 1000, // 15 минут
    maxRequests: 5,
  },
  // Лимит для загрузки файлов
  upload: {
    windowMs: 60 * 60 * 1000, // 1 час
    maxRequests: 10,
  },
  // Лимит для голосования
  vote: {
    windowMs: 60 * 1000, // 1 минута
    maxRequests: 10,
  },
  // Лимит для API запросов
  api: {
    windowMs: 60 * 1000, // 1 минута
    maxRequests: 60,
  },
  // Лимит для feedback
  feedback: {
    windowMs: 60 * 60 * 1000, // 1 час
    maxRequests: 3,
  },
};

