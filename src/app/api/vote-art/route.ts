// src/app/api/vote-art/route.ts

import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const artworkId = searchParams.get("artworkId");
    if (!artworkId) {
      return NextResponse.json({ error: "Missing artworkId" }, { status: 400 });
    }

    const result = await query(
      "SELECT COUNT(*) FROM votes WHERE artwork_id = $1",
      [parseInt(artworkId)]
    );

    const votes = parseInt(result.rows[0].count, 10) || 0;
    return NextResponse.json({ votes }, { status: 200 });
  } catch (error) {
    console.error("Error in vote-art GET route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { artworkId } = await request.json();

    if (!artworkId) {
      return NextResponse.json({ error: "Artwork ID is required" }, { status: 400 });
    }

    const discordId = request.cookies.get("discord_id")?.value;
    if (!discordId) {
      return NextResponse.json({ error: "Unauthorized: Discord ID not found" }, { status: 401 });
    }

    // Запрашиваем vote_limit из таблицы user_roles
    const userRoleResult = await query(
      "SELECT vote_limit FROM user_roles WHERE discord_id = $1",
      [discordId]
    );

    const userRoleData = userRoleResult.rows[0];
    if (!userRoleData) {
      console.error("User role not found for discord_id:", discordId);
      return NextResponse.json({ error: "User role not found" }, { status: 403 });
    }

    const voteLimit = userRoleData.vote_limit ?? 0;

    // Проверяем, сколько голосов уже отдано пользователем
    const voteCountResult = await query(
      "SELECT COUNT(*) FROM votes WHERE discord_id = $1",
      [discordId]
    );
    const currentVotes = parseInt(voteCountResult.rows[0].count, 10) || 0;

    // Проверяем, не превышен ли лимит голосов
    if (currentVotes >= voteLimit) {
      console.warn(`User ${discordId} attempted to vote beyond limit: ${currentVotes}/${voteLimit}`);
      return NextResponse.json(
        { error: `You have reached your voting limit of ${voteLimit} votes for your role` },
        { status: 403 }
      );
    }

    // Проверяем, голосовал ли пользователь за этот арт
    const existingVoteResult = await query(
      "SELECT id FROM votes WHERE artwork_id = $1 AND discord_id = $2 LIMIT 1",
      [artworkId, discordId]
    );

    if (existingVoteResult.rows.length > 0) {
      return NextResponse.json({ error: "You have already voted for this artwork" }, { status: 400 });
    }

    // Проверяем, существует ли арт и можно ли за него голосовать
    const artworkResult = await query(
      "SELECT id, is_approved, is_hidden FROM artworks WHERE id = $1",
      [artworkId]
    );

    const artwork = artworkResult.rows[0];
    if (!artwork) {
      return NextResponse.json({ error: "Artwork not found" }, { status: 404 });
    }

    if (!artwork.is_approved || artwork.is_hidden) {
      return NextResponse.json({ error: "Artwork is not approved or is hidden" }, { status: 403 });
    }

    // Вставляем запись в таблицу votes
    await query(
      "INSERT INTO votes (artwork_id, discord_id) VALUES ($1, $2)",
      [artworkId, discordId]
    );

    // Получаем обновленное количество голосов
    const updatedCountResult = await query(
      "SELECT COUNT(*) FROM votes WHERE artwork_id = $1",
      [artworkId]
    );
    const updatedCount = parseInt(updatedCountResult.rows[0].count, 10) || 0;

    return NextResponse.json({ votes: updatedCount }, { status: 200 });
  } catch (error) {
    console.error("Error in vote-art POST route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { artworkId } = await request.json();

    if (!artworkId) {
      return NextResponse.json({ error: "Artwork ID is required" }, { status: 400 });
    }

    const discordId = request.cookies.get("discord_id")?.value;
    if (!discordId) {
      return NextResponse.json({ error: "Unauthorized: Discord ID not found" }, { status: 401 });
    }

    // Проверяем, существует ли голос пользователя
    const existingVoteResult = await query(
      "SELECT id FROM votes WHERE artwork_id = $1 AND discord_id = $2 LIMIT 1",
      [artworkId, discordId]
    );

    if (existingVoteResult.rows.length === 0) {
      return NextResponse.json({ error: "You have not voted for this artwork" }, { status: 400 });
    }

    // Удаляем голос
    await query(
      "DELETE FROM votes WHERE artwork_id = $1 AND discord_id = $2",
      [artworkId, discordId]
    );

    // Получаем обновленное количество голосов
    const updatedCountResult = await query(
      "SELECT COUNT(*) FROM votes WHERE artwork_id = $1",
      [artworkId]
    );
    const updatedCount = parseInt(updatedCountResult.rows[0].count, 10) || 0;

    return NextResponse.json({ votes: updatedCount }, { status: 200 });
  } catch (error) {
    console.error("Error in vote-art DELETE route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}