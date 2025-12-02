-- SQL скрипт для добавления поля x_post_url в таблицу artworks
-- Выполните этот скрипт в Supabase SQL Editor

ALTER TABLE artworks 
ADD COLUMN IF NOT EXISTS x_post_url VARCHAR(500);

-- Комментарий к полю
COMMENT ON COLUMN artworks.x_post_url IS 'Optional link to X (Twitter) post';

