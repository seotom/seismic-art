// src/lib/db.ts

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Проверка наличия обязательных переменных окружения
if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
  const missingVars = [];
  if (!supabaseUrl) missingVars.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!supabaseAnonKey) missingVars.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  if (!supabaseServiceKey) missingVars.push('SUPABASE_SERVICE_ROLE_KEY');
  
  throw new Error(
    `Missing required environment variables: ${missingVars.join(', ')}\n\n` +
    'Please create a .env.local file in the root directory with your configuration.\n' +
    'See README.md or SUPABASE_MIGRATION.md for setup instructions.\n\n' +
    'Example .env.local file:\n' +
    'NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co\n' +
    'NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here\n' +
    'SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here\n' +
    '... (see README.md for full list)'
  );
}

// Клиент для серверных операций (с service role key для полного доступа)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Клиент для клиентских операций (с anon key)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Вспомогательная функция для обратной совместимости
// Конвертирует простые SQL запросы в методы Supabase
// Для сложных запросов лучше использовать методы Supabase напрямую
export async function query(text: string, params: (string | number | boolean | null | (string | number | boolean | null)[])[] = []) {
  // Простая обработка SELECT запросов
  if (text.trim().toUpperCase().startsWith('SELECT')) {
    // Для SELECT используем прямые SQL через Supabase
    // Supabase поддерживает SQL через .rpc(), но проще использовать .from()
    // Пока оставим заглушку - все запросы нужно будет переписать на методы Supabase
    throw new Error('Please use Supabase methods directly instead of raw SQL. Use supabaseAdmin.from() methods.');
  }
  
  // Для INSERT, UPDATE, DELETE также нужно использовать методы Supabase
  throw new Error('Please use Supabase methods directly instead of raw SQL.');
}

export default supabaseAdmin;
