// src/app/api/auth/discord/callback/route.ts

import { NextRequest, NextResponse } from "next/server";
import { 
  SEISMIC_GUILD_ID,
  ADMIN_DISCORD_IDS,
  MAGNITUDE_1_ROLE_ID,
  MAGNITUDE_2_ROLE_ID,
  MAGNITUDE_3_ROLE_ID,
  MAGNITUDE_4_ROLE_ID,
  MAGNITUDE_5_ROLE_ID,
  MAGNITUDE_6_ROLE_ID,
  MAGNITUDE_7_ROLE_ID,
  MAGNITUDE_8_ROLE_ID,
  MAGNITUDE_9_ROLE_ID,
  LEADERS_ROLE_ID,
  MODS_ROLE_ID,
} from "@/lib/constants";
import { supabaseAdmin } from "@/lib/db";
import { createRateLimitMiddleware, rateLimitConfigs } from "@/lib/rate-limit";

// Сопоставление ID ролей с их названиями
const ROLE_MAP: { [key: string]: string } = {
  "1346572377470795966": "Magnitude 1.0",
  "1346572773656367114": "Magnitude 2.0",
  "1346572989654765691": "Magnitude 3.0",
  "1346583232220500051": "Magnitude 4.0",
  "1346583465704951879": "Magnitude 5.0",
  "1346583601025781760": "Magnitude 6.0",
  "1346583708018278481": "Magnitude 7.0",
  "1346583804630011914": "Magnitude 8.0",
  "1346583929473335429": "Magnitude 9.0",
  "1349734170137722891": "Leader",
  "1346562716680192012": "Moderator",
};

// Лимиты загрузки артов на основе роли
const ART_UPLOAD_LIMITS: { [key: string]: number } = {
  "Magnitude 1.0": 1,
  "Magnitude 2.0": 2,
  "Magnitude 3.0": 3,
  "Magnitude 4.0": 4,
  "Magnitude 5.0": 5,
  "Magnitude 6.0": 6,
  "Magnitude 7.0": 7,
  "Magnitude 8.0": 8,
  "Magnitude 9.0": 9,
};

// Лимиты голосования на основе роли (Magnitude 1.0 исключен)
const VOTE_LIMITS: { [key: string]: number } = {
  "Magnitude 2.0": 4,
  "Magnitude 3.0": 8,
  "Magnitude 4.0": 12,
  "Magnitude 5.0": 16,
  "Magnitude 6.0": 20,
  "Magnitude 7.0": 24,
  "Magnitude 8.0": 28,
  "Magnitude 9.0": 32,
};

export async function GET(request: NextRequest) {
  // Rate limiting для авторизации
  const rateLimit = createRateLimitMiddleware(rateLimitConfigs.auth);
  const rateLimitResponse = await rateLimit(request);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const state = requestUrl.searchParams.get("state"); // Получаем state
  const baseUrl = process.env.NEXT_PUBLIC_URL;

  if (!baseUrl) {
    console.error("NEXT_PUBLIC_URL is not defined in .env");
    return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
  }

  if (!code) {
    return NextResponse.redirect(`${baseUrl}${state === "admin" ? "/admin/login" : "/"}?error=no_code`);
  }

  const response = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID!,
      client_secret: process.env.DISCORD_CLIENT_SECRET!,
      grant_type: "authorization_code",
      redirect_uri: `${baseUrl}/api/auth/discord/callback`,
      code,
      scope: "identify guilds.members.read",
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    console.error("Discord token error:", data);
    return NextResponse.redirect(`${baseUrl}${state === "admin" ? "/admin/login" : "/"}?error=auth_failed`);
  }

  const accessToken = data.access_token;
  const refreshToken = data.refresh_token;
  const expiresIn = data.expires_in;

  const userResponse = await fetch("https://discord.com/api/users/@me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const userData = await userResponse.json();
  const discordId = userData.id;

  // Получаем данные о пользователе на сервере Seismic
  let userRole = "Guest"; // Основная роль для отображения
  let userRoles: string[] = []; // Все роли пользователя
  let hasArtSubmissionRole = false; // Флаг наличия роли Magnitude 3.0 или Admin
  let hasVotingRole = false; // Флаг для голосования
  let uploadLimit = 0; // Лимит загрузки артов
  let voteLimit = 0; // Лимит голосов
  let submittedCount = 0; // Количество загруженных артов

  // Попытка получить роли через пользовательский токен
  try {
    const guildMemberResponse = await fetch(
      `https://discord.com/api/users/@me/guilds/${SEISMIC_GUILD_ID}/member`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (guildMemberResponse.ok) {
      const memberData = await guildMemberResponse.json();

      // Получаем все роли пользователя и преобразуем их в названия
      userRoles = memberData.roles
        .map((roleId: string) => ROLE_MAP[roleId] || roleId)
        .filter((role: string) => Object.values(ROLE_MAP).includes(role));

      // Определяем основную роль и лимиты
      if (memberData.roles.includes(LEADERS_ROLE_ID)) {
        userRole = "Leaders";
        hasArtSubmissionRole = true;
        hasVotingRole = true;
        uploadLimit = Infinity; // Админы могут загружать сколько угодно
        voteLimit = Infinity; // Админы могут голосовать сколько угодно
      } else {
        // Ищем самую "высокую" роль Magnitude
        const magnitudeRoles = userRoles.filter((role) => role.startsWith("Magnitude"));
        if (magnitudeRoles.length > 0) {
          // Сортируем роли по числу (Magnitude 9.0 > Magnitude 8.0 и т.д.)
          magnitudeRoles.sort((a, b) => {
            const aNum = parseFloat(a.split(" ")[1]);
            const bNum = parseFloat(b.split(" ")[1]);
            return bNum - aNum;
          });
          userRole = magnitudeRoles[0]; // Берём самую высокую роль
        }

        // Проверяем роли для возможности загрузки артов
        if (
          memberData.roles.includes(MAGNITUDE_1_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_2_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_3_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_4_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_5_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_6_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_7_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_8_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_9_ROLE_ID)
        ) {
          hasArtSubmissionRole = true;
          uploadLimit = ART_UPLOAD_LIMITS[userRole] || 0;
        }

        // Проверяем роли для голосования (Magnitude 2.0 и выше)
        if (
          memberData.roles.includes(MAGNITUDE_2_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_3_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_4_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_5_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_6_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_7_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_8_ROLE_ID) ||
          memberData.roles.includes(MAGNITUDE_9_ROLE_ID)
        ) {
          hasVotingRole = true;
          voteLimit = VOTE_LIMITS[userRole] || 0;
        }
      }
    }
  } catch (error) {
    console.error("Error fetching guild member data (user token):", error);
  }

  // Если роли не получены, пробуем запросить через бота
  if (userRoles.length === 0) {
    try {
      const botGuildMemberResponse = await fetch(
        `https://discord.com/api/guilds/${SEISMIC_GUILD_ID}/members/${discordId}`,
        {
          headers: {
            Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`,
          },
        }
      );

      if (botGuildMemberResponse.ok) {
        const botMemberData = await botGuildMemberResponse.json();

        // Получаем все роли пользователя и преобразуем их в названия
        userRoles = botMemberData.roles
          .map((roleId: string) => ROLE_MAP[roleId] || roleId)
          .filter((role: string) => Object.values(ROLE_MAP).includes(role));

        // Определяем основную роль и лимиты
        if (botMemberData.roles.includes(LEADERS_ROLE_ID)) {
          userRole = "Leader";
          hasArtSubmissionRole = true;
          hasVotingRole = true;
          uploadLimit = Infinity;
          voteLimit = Infinity;
        } else {
          // Ищем самую "высокую" роль Magnitude
          const magnitudeRoles = userRoles.filter((role) => role.startsWith("Magnitude"));
          if (magnitudeRoles.length > 0) {
            magnitudeRoles.sort((a, b) => {
              const aNum = parseFloat(a.split(" ")[1]);
              const bNum = parseFloat(b.split(" ")[1]);
              return bNum - aNum;
            });
            userRole = magnitudeRoles[0];
          }

          // Проверяем роли для возможности загрузки артов
          if (
            botMemberData.roles.includes(MAGNITUDE_1_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_2_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_3_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_4_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_5_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_6_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_7_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_8_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_9_ROLE_ID)
          ) {
            hasArtSubmissionRole = true;
            uploadLimit = ART_UPLOAD_LIMITS[userRole] || 0;
          }

          // Проверяем роли для голосования (Magnitude 2.0 и выше)
          if (
            botMemberData.roles.includes(MAGNITUDE_2_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_3_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_4_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_5_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_6_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_7_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_8_ROLE_ID) ||
            botMemberData.roles.includes(MAGNITUDE_9_ROLE_ID)
          ) {
            hasVotingRole = true;
            voteLimit = VOTE_LIMITS[userRole] || 0;
          }
        }
      }
    } catch (error) {
      console.error("Error fetching guild member data (bot token):", error);
    }
  }

  // Сохраняем или обновляем данные пользователя в таблице user_roles
  try {
    const uploadLimitValue = userRole === "Moderators" ? 999 : (ART_UPLOAD_LIMITS[userRole] || 0);
    const voteLimitValue = userRole === "Moderators" ? 999 : (VOTE_LIMITS[userRole] || 0);

    const { error: upsertError } = await supabaseAdmin
      .from("user_roles")
      .upsert(
        {
          discord_id: discordId,
          role_name: userRole,
          upload_limit: uploadLimitValue,
          vote_limit: voteLimitValue,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "discord_id",
        }
      );

    if (upsertError) {
      console.error("Error saving user role to database:", upsertError);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
  } catch (error) {
    console.error("Error saving user role to database:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }

  // Получаем количество загруженных артов
  if (discordId && uploadLimit > 0) {
    try {
      const { count, error: countError } = await supabaseAdmin
        .from("artworks")
        .select("*", { count: "exact", head: true })
        .eq("discord_id", discordId);
      
      if (!countError) {
        submittedCount = count || 0;
      }
    } catch (err) {
      console.error("Error fetching submitted artworks:", err);
    }
  }

  // Определяем URL редиректа до создания ответа
  let redirectUrl: string;
  if (state === "admin") {
    if (!ADMIN_DISCORD_IDS.includes(discordId)) {
      redirectUrl = `${baseUrl}/admin/login?error=not_admin`;
    } else {
      redirectUrl = `${baseUrl}/admin`;
    }
  } else {
    redirectUrl = `${baseUrl}/`;
  }

  // Создаём редирект-ответ
  const redirectResponse = NextResponse.redirect(redirectUrl);

  // Устанавливаем cookies напрямую в ответ редиректа
  // ВАЖНО: Используем sameSite: "lax" для OAuth callback, чтобы cookies могли быть установлены при редиректе с внешнего домена
  // Критически важные токены - только httpOnly для защиты от XSS
  redirectResponse.cookies.set("discord_access_token", accessToken, { 
    path: "/", 
    maxAge: expiresIn, 
    secure: true, 
    httpOnly: true,  // ✅ ИСПРАВЛЕНО: защита от XSS
    sameSite: "lax"  // ✅ ИСПРАВЛЕНО: "lax" для OAuth callback (позволяет установку при редиректе)
  });
  redirectResponse.cookies.set("discord_refresh_token", refreshToken, { 
    path: "/", 
    maxAge: expiresIn, 
    secure: true, 
    httpOnly: true,  // ✅ ИСПРАВЛЕНО: защита от XSS
    sameSite: "lax"  // ✅ ИСПРАВЛЕНО: "lax" для OAuth callback
  });
  // Публичные данные - доступны для клиента, но с защитой sameSite
  redirectResponse.cookies.set("discord_username", userData.username, { 
    path: "/", 
    maxAge: expiresIn, 
    secure: true, 
    httpOnly: false,  // Используется на клиенте для отображения
    sameSite: "lax"  // ✅ ИСПРАВЛЕНО: "lax" для OAuth callback
  });
  redirectResponse.cookies.set("discord_id", discordId, { 
    path: "/", 
    maxAge: expiresIn, 
    secure: true, 
    httpOnly: false,  // Используется на клиенте для проверки прав
    sameSite: "lax"  // ✅ ИСПРАВЛЕНО: "lax" для OAuth callback
  });
  redirectResponse.cookies.set("discord_role", userRole, { 
    path: "/", 
    maxAge: expiresIn, 
    secure: true, 
    httpOnly: false,  // Используется на клиенте для отображения
    sameSite: "lax"  // ✅ ИСПРАВЛЕНО: "lax" для OAuth callback
  });
  redirectResponse.cookies.set("discord_roles", JSON.stringify(userRoles), { 
    path: "/", 
    maxAge: expiresIn, 
    secure: true, 
    httpOnly: false,  // Используется на клиенте для отображения
    sameSite: "lax"  // ✅ ИСПРАВЛЕНО: "lax" для OAuth callback
  });
  redirectResponse.cookies.set("has_art_submission_role", hasArtSubmissionRole.toString(), { 
    path: "/", 
    maxAge: expiresIn, 
    secure: true, 
    httpOnly: false,  // Используется на клиенте для UI
    sameSite: "lax"  // ✅ ИСПРАВЛЕНО: "lax" для OAuth callback
  });
  redirectResponse.cookies.set("has_voting_role", hasVotingRole.toString(), { 
    path: "/", 
    maxAge: expiresIn, 
    secure: true, 
    httpOnly: false,  // Используется на клиенте для UI
    sameSite: "lax"  // ✅ ИСПРАВЛЕНО: "lax" для OAuth callback
  });
  redirectResponse.cookies.set("upload_limit", String(uploadLimit ?? 0), { 
    path: "/", 
    maxAge: expiresIn, 
    secure: true, 
    httpOnly: false,  // Используется на клиенте для UI
    sameSite: "lax"  // ✅ ИСПРАВЛЕНО: "lax" для OAuth callback
  });
  redirectResponse.cookies.set("vote_limit", String(voteLimit ?? 0), { 
    path: "/", 
    maxAge: expiresIn, 
    secure: true, 
    httpOnly: false,  // Используется на клиенте для UI
    sameSite: "lax"  // ✅ ИСПРАВЛЕНО: "lax" для OAuth callback
  });
  redirectResponse.cookies.set("submitted_count", String(submittedCount ?? 0), { 
    path: "/", 
    maxAge: expiresIn, 
    secure: true, 
    httpOnly: false,  // Используется на клиенте для UI
    sameSite: "lax"  // ✅ ИСПРАВЛЕНО: "lax" для OAuth callback
  });

  return redirectResponse;
}