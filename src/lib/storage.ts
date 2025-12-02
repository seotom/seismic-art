// src/lib/storage.ts

import { supabaseAdmin } from './db';

const STORAGE_BUCKET = 'artworks';

/**
 * Загружает файл в Supabase Storage
 */
export async function uploadFile(file: Buffer, fileName: string): Promise<string> {
  const { data, error } = await supabaseAdmin.storage
    .from(STORAGE_BUCKET)
    .upload(fileName, file, {
      contentType: 'image/webp',
      upsert: false
    });

  if (error) {
    console.error('Error uploading file to Supabase Storage:', error);
    throw error;
  }

  // Получаем публичный URL
  const { data: urlData } = supabaseAdmin.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(data.path);

  return urlData.publicUrl;
}

/**
 * Удаляет файл из Supabase Storage
 */
export async function deleteFile(fileUrl: string): Promise<void> {
  try {
    // Извлекаем путь к файлу из URL
    const url = new URL(fileUrl);
    const pathParts = url.pathname.split('/');
    const fileName = pathParts[pathParts.length - 1];
    
    // Если файл находится в bucket artworks
    const filePath = fileName;

    const { error } = await supabaseAdmin.storage
      .from(STORAGE_BUCKET)
      .remove([filePath]);

    if (error) {
      console.warn(`Failed to delete file ${filePath} from Supabase Storage:`, error);
      // Не бросаем ошибку, так как файл может уже быть удален
    } else {
      console.log(`Successfully deleted file: ${filePath}`);
    }
  } catch (err) {
    console.warn(`Error parsing file URL ${fileUrl}:`, err);
  }
}

/**
 * Удаляет файл по имени файла (извлекает из image_url)
 */
export async function deleteFileByUrl(imageUrl: string): Promise<void> {
  if (!imageUrl) return;

  try {
    // Если это старый локальный URL, просто пропускаем (для обратной совместимости)
    if (imageUrl.includes('/storage/') && !imageUrl.includes('supabase') && !imageUrl.includes('supabase.co')) {
      const fileName = imageUrl.split('/storage/').pop()?.split('?')[0];
      if (fileName) {
        const { error } = await supabaseAdmin.storage
          .from(STORAGE_BUCKET)
          .remove([fileName]);

        if (error && !error.message?.includes('not found')) {
          console.warn(`Failed to delete file ${fileName}:`, error);
        }
      }
      return;
    }

    // Для Supabase URL извлекаем путь
    // Формат: https://xxxxx.supabase.co/storage/v1/object/public/artworks/filename.webp
    let filePath: string | null = null;

    try {
      const url = new URL(imageUrl);
      // Пытаемся найти путь в URL Supabase Storage
      const pathMatch = url.pathname.match(/\/storage\/v1\/object\/public\/artworks\/(.+)/);
      if (pathMatch) {
        filePath = pathMatch[1];
      } else {
        // Альтернативный формат или просто имя файла в конце
        const parts = url.pathname.split('/');
        const lastPart = parts[parts.length - 1];
        if (lastPart && lastPart.includes('.')) {
          filePath = lastPart.split('?')[0]; // Убираем query параметры
        }
      }
    } catch (urlError) {
      // Если не удалось распарсить URL, пытаемся извлечь имя файла напрямую
      const fileName = imageUrl.split('/').pop()?.split('?')[0];
      if (fileName && fileName.includes('.')) {
        filePath = fileName;
      }
    }

    if (filePath) {
      const { error } = await supabaseAdmin.storage
        .from(STORAGE_BUCKET)
        .remove([filePath]);

      if (error && !error.message?.includes('not found') && !error.message?.includes('No such file')) {
        console.warn(`Failed to delete file ${filePath} from Supabase Storage:`, error);
      } else {
        console.log(`Successfully deleted file: ${filePath}`);
      }
    } else {
      console.warn(`Could not extract file path from URL: ${imageUrl}`);
    }
  } catch (err) {
    console.warn(`Error deleting file from URL ${imageUrl}:`, err);
  }
}

