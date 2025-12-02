# Миграция на Supabase

Проект был успешно мигрирован с локальной PostgreSQL базы данных и локального хранения файлов на Supabase.

## Что изменилось

### База данных
- **Было**: Локальная PostgreSQL через библиотеку `pg`
- **Стало**: Supabase (PostgreSQL в облаке) через `@supabase/supabase-js`

### Хранение файлов
- **Было**: Локальное хранение в `public/storage/`
- **Стало**: Supabase Storage (bucket `artworks`)

### Зависимости
- **Удалено**: `pg`, `@neondatabase/serverless`, `@vercel/blob`
- **Используется**: `@supabase/supabase-js` (уже был в зависимостях)

## Настройка Supabase

### 1. Создание проекта Supabase

1. Перейдите на [supabase.com](https://supabase.com)
2. Создайте новый проект
3. Запишите:
   - Project URL (например: `https://xxxxx.supabase.co`)
   - Anon/Public Key
   - Service Role Key (в Settings > API)

### 2. Настройка базы данных

Выполните следующие SQL запросы в SQL Editor Supabase:

```sql
-- Таблица артов
CREATE TABLE artworks (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image_url VARCHAR(500) NOT NULL,
    username VARCHAR(100) NOT NULL,
    discord_id VARCHAR(50),
    is_approved BOOLEAN DEFAULT false,
    is_hidden BOOLEAN DEFAULT false,
    is_legend BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Таблица голосов
CREATE TABLE votes (
    id BIGSERIAL PRIMARY KEY,
    artwork_id BIGINT REFERENCES artworks(id) ON DELETE CASCADE,
    discord_id VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(artwork_id, discord_id)
);

-- Таблица ролей пользователей
CREATE TABLE user_roles (
    discord_id VARCHAR(50) PRIMARY KEY,
    role_name VARCHAR(50),
    upload_limit INTEGER DEFAULT 0,
    vote_limit INTEGER DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Таблица настроек сайта (опционально, если используется)
CREATE TABLE site_settings (
    setting_name VARCHAR(100) PRIMARY KEY,
    setting_value BOOLEAN,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Индексы для производительности
CREATE INDEX idx_artworks_approved ON artworks(is_approved, is_hidden);
CREATE INDEX idx_votes_artwork ON votes(artwork_id);
CREATE INDEX idx_votes_discord ON votes(discord_id);
CREATE INDEX idx_artworks_discord ON artworks(discord_id);

-- Вставка начальной настройки голосования (если используется)
INSERT INTO site_settings (setting_name, setting_value) 
VALUES ('voting_enabled', true) 
ON CONFLICT (setting_name) DO NOTHING;
```

### 3. Настройка Supabase Storage

1. Перейдите в Storage в панели Supabase
2. Создайте новый bucket с именем `artworks`
3. Настройте политики доступа:
   - **Public Access**: Включите для чтения (чтобы изображения были доступны публично)
   - **Upload Policy**: Настройте по необходимости (можно ограничить только для авторизованных пользователей)

Пример политики для публичного чтения:
```sql
-- Политика для публичного чтения
CREATE POLICY "Public Access" ON storage.objects
FOR SELECT USING (bucket_id = 'artworks');

-- Политика для загрузки (только для авторизованных пользователей)
CREATE POLICY "Authenticated users can upload" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'artworks');
```

### 4. Настройка переменных окружения

Создайте файл `.env.local` в корне проекта `seismic-art/`:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Discord OAuth (остальные настройки остаются без изменений)
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
DISCORD_BOT_TOKEN=your_discord_bot_token

# Application URL
NEXT_PUBLIC_URL=http://localhost:3000

# Discord Guild and Roles
SEISMIC_GUILD_ID=your_guild_id
ADMIN_DISCORD_IDS=your_discord_id_1,your_discord_id_2

# Discord Role IDs
MAGNITUDE_1_ROLE_ID=1346572377470795966
MAGNITUDE_2_ROLE_ID=1346572773656367114
MAGNITUDE_3_ROLE_ID=1346572989654765691
MAGNITUDE_4_ROLE_ID=1346583232220500051
MAGNITUDE_5_ROLE_ID=1346583465704951879
MAGNITUDE_6_ROLE_ID=1346583601025781760
MAGNITUDE_7_ROLE_ID=1346583708018278481
MAGNITUDE_8_ROLE_ID=1346583804630011914
MAGNITUDE_9_ROLE_ID=1346583929473335429
LEADERS_ROLE_ID=1349734170137722891
MODS_ROLE_ID=1346562716680192012

# Optional Settings
HOME_PER_PAGE=10
ADMIN_PER_PAGE=10
NEXT_PUBLIC_MAX_ARTWORKS=10
```

### 5. Установка зависимостей

```bash
cd seismic-art
npm install
```

Убедитесь, что установлены только необходимые зависимости (старые `pg`, `@neondatabase/serverless`, `@vercel/blob` должны быть удалены).

## Миграция данных (опционально)

Если у вас есть существующие данные в локальной PostgreSQL базе:

1. Экспортируйте данные из локальной БД
2. Импортируйте в Supabase через SQL Editor или используйте инструменты миграции
3. Загрузите файлы изображений в Supabase Storage bucket `artworks`

## Изменения в коде

### Основные файлы

- `src/lib/db.ts` - Теперь использует Supabase клиент вместо PostgreSQL Pool
- `src/lib/storage.ts` - Новый файл для работы с Supabase Storage
- Все API routes обновлены для использования методов Supabase вместо SQL запросов
- Все страницы обновлены для работы с Supabase

### Ключевые изменения в API

- `query()` функция больше не используется напрямую
- Используются методы Supabase: `.from()`, `.select()`, `.insert()`, `.update()`, `.delete()`
- Файлы загружаются через `supabaseAdmin.storage.from('artworks').upload()`
- Файлы удаляются через `supabaseAdmin.storage.from('artworks').remove()`

## Проверка работы

1. Убедитесь, что все переменные окружения настроены
2. Запустите проект: `npm run dev`
3. Проверьте:
   - Загрузку артов (должны сохраняться в Supabase Storage)
   - Отображение артов (должны загружаться из Supabase)
   - Голосование (должно работать через Supabase)
   - Админ-панель (должна работать с Supabase)

## Важные замечания

1. **Service Role Key** должен храниться в секрете и использоваться только на сервере
2. **Anon Key** можно использовать на клиенте, но лучше использовать Service Role Key для серверных операций
3. Убедитесь, что политики доступа в Supabase настроены правильно
4. Bucket `artworks` должен быть создан и настроен перед использованием

## Поддержка

Если возникнут проблемы:
1. Проверьте логи в консоли браузера и сервера
2. Проверьте настройки в Supabase Dashboard
3. Убедитесь, что все переменные окружения установлены правильно

