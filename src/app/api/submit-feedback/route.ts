// src/app/api/submit-feedback/route.ts

import { NextRequest, NextResponse } from "next/server";
import { feedbackSchema, validateRequest } from "@/lib/validation";
import { createRateLimitMiddleware, rateLimitConfigs } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimit = createRateLimitMiddleware(rateLimitConfigs.feedback);
    const rateLimitResponse = await rateLimit(request);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const body = await request.json();
    
    // Валидация входных данных
    const validation = validateRequest(feedbackSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { name, discordX, message } = validation.data;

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
              value: name,
              inline: true,
            },
            {
              name: "Discord Username",
              value: discordX,
              inline: true,
            },
            {
              name: "Message",
              value: message.length > 1000 
                ? message.substring(0, 1000) + "..."
                : message,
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

