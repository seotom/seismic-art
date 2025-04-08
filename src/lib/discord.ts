// src/lib/discord.ts

export const getUserGuilds = async (accessToken: string) => {
    const response = await fetch("https://discord.com/api/users/@me/guilds", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  
    if (!response.ok) {
      throw new Error("Failed to fetch user guilds");
    }
  
    return response.json();
  };
  
  export const getUserGuildMember = async (accessToken: string, guildId: string) => {
    const response = await fetch(`https://discord.com/api/users/@me/guilds/${guildId}/member`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  
    if (!response.ok) {
      throw new Error("Failed to fetch guild member data");
    }
  
    return response.json();
  };