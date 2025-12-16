// src/app/api/vote-art/route.ts

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/db";
import { artworkIdSchema, validateRequest } from "@/lib/validation";
import { createRateLimitMiddleware, rateLimitConfigs, getUserIdentifier, getClientIdentifier } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const artworkIdParam = searchParams.get("artworkId");
    
    // Валидация artworkId
    const validation = validateRequest(artworkIdSchema, artworkIdParam);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const artworkId = validation.data;

    const { count, error } = await supabaseAdmin
      .from("votes")
      .select("*", { count: "exact", head: true })
      .eq("artwork_id", artworkId);

    if (error) {
      console.error("Error counting votes:", error);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }

    const votes = count || 0;
    return NextResponse.json({ votes }, { status: 200 });
  } catch (error) {
    console.error("Error in vote-art GET route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimit = createRateLimitMiddleware(rateLimitConfigs.vote);
    const rateLimitResponse = await rateLimit(request);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const body = await request.json();
    
    // Валидация входных данных
    const { voteArtworkSchema } = await import("@/lib/validation");
    const validation = validateRequest(voteArtworkSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { artworkId } = validation.data;

    const discordId = request.cookies.get("discord_id")?.value;
    if (!discordId) {
      return NextResponse.json({ error: "Unauthorized: Discord ID not found" }, { status: 401 });
    }

    // Запрашиваем vote_limit из таблицы user_roles
    const { data: userRoleData, error: userRoleError } = await supabaseAdmin
      .from("user_roles")
      .select("vote_limit")
      .eq("discord_id", discordId)
      .single();

    if (userRoleError || !userRoleData) {
      console.error("User role not found for discord_id:", discordId, userRoleError);
      return NextResponse.json({ error: "User role not found" }, { status: 403 });
    }

    const voteLimit = userRoleData.vote_limit ?? 0;

    // Проверяем, сколько голосов уже отдано пользователем
    const { count: currentVotes, error: voteCountError } = await supabaseAdmin
      .from("votes")
      .select("*", { count: "exact", head: true })
      .eq("discord_id", discordId);

    if (voteCountError) {
      console.error("Error counting user votes:", voteCountError);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }

    // Проверяем, не превышен ли лимит голосов
    if ((currentVotes || 0) >= voteLimit) {
      console.warn(`User ${discordId} attempted to vote beyond limit: ${currentVotes}/${voteLimit}`);
      return NextResponse.json(
        { error: `You have reached your voting limit of ${voteLimit} votes for your role` },
        { status: 403 }
      );
    }

    // Проверяем, голосовал ли пользователь за этот арт
    const { data: existingVote, error: existingVoteError } = await supabaseAdmin
      .from("votes")
      .select("id")
      .eq("artwork_id", artworkId)
      .eq("discord_id", discordId)
      .limit(1)
      .single();

    if (existingVote && !existingVoteError) {
      return NextResponse.json({ error: "You have already voted for this artwork" }, { status: 400 });
    }

    // Проверяем, существует ли арт и можно ли за него голосовать
    const { data: artwork, error: artworkError } = await supabaseAdmin
      .from("artworks")
      .select("id, is_approved, is_hidden")
      .eq("id", artworkId)
      .single();

    if (artworkError || !artwork) {
      return NextResponse.json({ error: "Artwork not found" }, { status: 404 });
    }

    if (!artwork.is_approved || artwork.is_hidden) {
      return NextResponse.json({ error: "Artwork is not approved or is hidden" }, { status: 403 });
    }

    // Вставляем запись в таблицу votes
    const { error: insertError } = await supabaseAdmin
      .from("votes")
      .insert({
        artwork_id: artworkId,
        discord_id: discordId,
      });

    if (insertError) {
      console.error("Error inserting vote:", insertError);
      return NextResponse.json({ error: "Failed to vote" }, { status: 500 });
    }

    // Получаем обновленное количество голосов
    const { count: updatedCount, error: countError } = await supabaseAdmin
      .from("votes")
      .select("*", { count: "exact", head: true })
      .eq("artwork_id", artworkId);

    if (countError) {
      console.error("Error counting votes after insert:", countError);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }

    return NextResponse.json({ votes: updatedCount || 0 }, { status: 200 });
  } catch (error) {
    console.error("Error in vote-art POST route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Валидация входных данных
    const { voteArtworkSchema } = await import("@/lib/validation");
    const validation = validateRequest(voteArtworkSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { artworkId } = validation.data;

    const discordId = request.cookies.get("discord_id")?.value;
    if (!discordId) {
      return NextResponse.json({ error: "Unauthorized: Discord ID not found" }, { status: 401 });
    }

    // Проверяем, существует ли голос пользователя
    const { data: existingVote, error: existingVoteError } = await supabaseAdmin
      .from("votes")
      .select("id")
      .eq("artwork_id", artworkId)
      .eq("discord_id", discordId)
      .limit(1)
      .single();

    if (existingVoteError || !existingVote) {
      return NextResponse.json({ error: "You have not voted for this artwork" }, { status: 400 });
    }

    // Удаляем голос
    const { error: deleteError } = await supabaseAdmin
      .from("votes")
      .delete()
      .eq("artwork_id", artworkId)
      .eq("discord_id", discordId);

    if (deleteError) {
      console.error("Error deleting vote:", deleteError);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }

    // Получаем обновленное количество голосов
    const { count: updatedCount, error: countError } = await supabaseAdmin
      .from("votes")
      .select("*", { count: "exact", head: true })
      .eq("artwork_id", artworkId);

    if (countError) {
      console.error("Error counting votes after delete:", countError);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }

    return NextResponse.json({ votes: updatedCount || 0 }, { status: 200 });
  } catch (error) {
    console.error("Error in vote-art DELETE route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
