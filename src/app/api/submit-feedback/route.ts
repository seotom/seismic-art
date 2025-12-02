// src/app/api/submit-feedback/route.ts

import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { name, discordX, message } = await request.json();

    // Валидация
    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    if (!discordX || !discordX.trim()) {
      return NextResponse.json(
        { error: "Discord Username is required" },
        { status: 400 }
      );
    }

    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Получаем Discord webhook URL из переменных окружения
    const discordWebhookUrl = process.env.DISCORD_FEEDBACK_WEBHOOK_URL;

    if (!discordWebhookUrl) {
      console.error("DISCORD_FEEDBACK_WEBHOOK_URL is not configured");
      return NextResponse.json(
        { error: "Feedback service is not configured" },
        { status: 500 }
      );
    }

    // Получаем Discord User ID для упоминания (опционально)
    const discordUserId = process.env.DISCORD_FEEDBACK_USER_ID;
    const mention = discordUserId ? `<@${discordUserId}>` : "";

    // Формируем сообщение для Discord
    const discordMessage = {
      content: mention, // Упоминание пользователя
      embeds: [
        {
          title: "📝 New Feedback",
          color: 0x825a6d, // Seismic accent color
          fields: [
            {
              name: "Name",
              value: name.trim(),
              inline: true,
            },
            {
              name: "Discord Username",
              value: discordX.trim(),
              inline: true,
            },
            {
              name: "Message",
              value: message.trim().length > 1000 
                ? message.trim().substring(0, 1000) + "..."
                : message.trim(),
              inline: false,
            },
          ],
          timestamp: new Date().toISOString(),
          footer: {
            text: "Seismic Art Area",
          },
        },
      ],
    };

    // Отправляем сообщение в Discord
    const discordResponse = await fetch(discordWebhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(discordMessage),
    });

    if (!discordResponse.ok) {
      console.error("Failed to send message to Discord:", await discordResponse.text());
      return NextResponse.json(
        { error: "Failed to send feedback" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in submit-feedback route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

