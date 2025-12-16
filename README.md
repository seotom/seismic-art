This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## ⚠️ Настройка переменных окружения

Перед запуском приложения необходимо создать файл `.env.local` в корне проекта с переменными окружения.

Скопируйте пример из `SUPABASE_MIGRATION.md` (раздел "Настройка переменных окружения") или создайте файл `.env.local` со следующим содержимым:

```env
# Supabase Configuration (обязательно)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Discord OAuth (обязательно)
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
DISCORD_BOT_TOKEN=your_discord_bot_token

# Application URL (обязательно)
NEXT_PUBLIC_URL=http://localhost:3000

# Discord Guild and Roles (обязательно)
SEISMIC_GUILD_ID=your_guild_id
ADMIN_DISCORD_IDS=your_discord_id_1,your_discord_id_2

# Discord Role IDs (обязательно)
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

**Важно:** Файл `.env.local` не должен быть закоммичен в Git (он уже в `.gitignore`).

Подробные инструкции по настройке см. в `SUPABASE_MIGRATION.md`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
