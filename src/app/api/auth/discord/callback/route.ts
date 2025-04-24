// src/app/api/auth/discord/callback/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { ADMIN_DISCORD_IDS } from "@/lib/constants";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

const SEISMIC_GUILD_ID = "1358476236875235530"; // Server ID
const MAGNITUDE_1_ROLE_ID = "1358476943934357596";
const MAGNITUDE_4_ROLE_ID = "1358477346973159482"; // ID роли Magnitude 4.0
const ADMIN_ROLE_ID = "1358479038695608472"; // ID роли Admin

// Сопоставление ID ролей с их названиями
const ROLE_MAP: { [key: string]: string } = {
  "1358476943934357596": "Magnitude 1.0",
  "1358477346973159482": "Magnitude 4.0",
  "1358479038695608472": "Admin",
};

export async function GET(request: NextRequest) {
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
  let hasArtSubmissionRole = false; // Флаг наличия роли Magnitude 4.0 или Admin
  let hasVotingRole = false; // Флаг для голосования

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
      // console.log("Guild member data (user token):", memberData);

      // Проверяем, есть ли роль Magnitude 4.0 или Admin
      if (memberData.roles.includes(MAGNITUDE_4_ROLE_ID)) {
        userRole = "Magnitude 4.0";
        hasArtSubmissionRole = true;
      } else if (memberData.roles.includes(ADMIN_ROLE_ID)) {
        userRole = "Admin";
        hasArtSubmissionRole = true;
      }

      // Проверяем роли для голосования (Magnitude 1.0 или выше)
      if (
        memberData.roles.includes(MAGNITUDE_1_ROLE_ID) ||
        memberData.roles.includes(MAGNITUDE_4_ROLE_ID) ||
        memberData.roles.includes(ADMIN_ROLE_ID)
      ) {
        hasVotingRole = true;
      }

      // Получаем все роли пользователя и преобразуем их в названия
      userRoles = memberData.roles
        .map((roleId: string) => ROLE_MAP[roleId] || roleId)
        .filter((role: string) => Object.values(ROLE_MAP).includes(role));
    } else {
      // console.log("User is not a member of the Seismic server or an error occurred.");
      console.log("User is not a member of the Seismic server or an error occurred.");
    }
  } catch (error) {
    console.error("Error fetching guild member data (user token):", error);
  }

  // Если роли не получены, пробуем запросить через бота
  if (userRoles.length === 0) {
    // console.log("Attempting to fetch roles using bot token...");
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
        // console.log("Guild member data (bot token):", botMemberData);

        // Проверяем роли заново
        if (botMemberData.roles.includes(MAGNITUDE_4_ROLE_ID)) {
          userRole = "Magnitude 4.0";
          hasArtSubmissionRole = true;
        } else if (botMemberData.roles.includes(ADMIN_ROLE_ID)) {
          userRole = "Admin";
          hasArtSubmissionRole = true;
        }

        if (
          botMemberData.roles.includes(MAGNITUDE_1_ROLE_ID) ||
          botMemberData.roles.includes(MAGNITUDE_4_ROLE_ID) ||
          botMemberData.roles.includes(ADMIN_ROLE_ID)
        ) {
          hasVotingRole = true;
        }

        userRoles = botMemberData.roles
          .map((roleId: string) => ROLE_MAP[roleId] || roleId)
          .filter((role: string) => Object.values(ROLE_MAP).includes(role));
      } else {
        // console.log("Failed to fetch guild member data with bot token:", await botGuildMemberResponse.json());
      }
    } catch (error) {
      console.error("Error fetching guild member data (bot token):", error);
    }
  }

  // Логируем итоговые данные
  // console.log("Final user roles:", userRoles);
  // console.log("User role:", userRole);
  // console.log("Has voting role:", hasVotingRole);
  // console.log("Has art submission role:", hasArtSubmissionRole);

  const cookieStore = await cookies();
  cookieStore.set("discord_access_token", accessToken, { path: "/", maxAge: expiresIn, secure: true, httpOnly: false });
  cookieStore.set("discord_refresh_token", refreshToken, { path: "/", maxAge: expiresIn, secure: true, httpOnly: false });
  cookieStore.set("discord_username", userData.username, { path: "/", maxAge: expiresIn, secure: true });
  cookieStore.set("discord_id", discordId, { path: "/", maxAge: expiresIn, secure: true });
  cookieStore.set("discord_role", userRole, { path: "/", maxAge: expiresIn, secure: true });
  cookieStore.set("discord_roles", JSON.stringify(userRoles), { path: "/", maxAge: expiresIn, secure: true });
  cookieStore.set("has_art_submission_role", hasArtSubmissionRole.toString(), { path: "/", maxAge: expiresIn, secure: true });
  cookieStore.set("has_voting_role", hasVotingRole.toString(), { path: "/", maxAge: expiresIn, secure: true });

  // Редирект в зависимости от state
  if (state === "admin") {
    if (!ADMIN_DISCORD_IDS.includes(discordId)) {
      return NextResponse.redirect(`${baseUrl}/admin/login?error=not_admin`);
    }
    return NextResponse.redirect(`${baseUrl}/admin`);
  } else {
    return NextResponse.redirect(`${baseUrl}/`);
  }
}