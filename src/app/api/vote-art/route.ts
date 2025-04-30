// src/app/api/vote-art/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const artworkId = searchParams.get("artworkId");
    if (!artworkId) {
      return NextResponse.json({ error: "Missing artworkId" }, { status: 400 });
    }

    const { count, error: countError } = await supabase
      .from("votes")
      .select("*", { count: "exact" })
      .eq("artwork_id", parseInt(artworkId));

    if (countError) {
      console.error("Error counting votes:", countError);
      return NextResponse.json({ error: "Failed to count votes" }, { status: 500 });
    }

    return NextResponse.json({ votes: count || 0 }, { status: 200 });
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
    const { data: userRoleData, error: userRoleError } = await supabase
      .from("user_roles")
      .select("vote_limit")
      .eq("discord_id", discordId)
      .single();

    if (userRoleError || !userRoleData) {
      console.error("Error fetching user role from Supabase:", userRoleError);
      return NextResponse.json({ error: "User role not found" }, { status: 403 });
    }

    const voteLimit = userRoleData.vote_limit ?? 0;

    // Проверяем, сколько голосов уже отдано пользователем
    const { count, error: countError } = await supabase
      .from("votes")
      .select("*", { count: "exact" })
      .eq("discord_id", discordId);

    if (countError) {
      console.error("Error fetching user votes count:", countError);
      return NextResponse.json({ error: "Failed to verify vote limit" }, { status: 500 });
    }

    const currentVotes = count ?? 0;

    // Проверяем, не превышен ли лимит голосов
    if (currentVotes >= voteLimit) {
      console.warn(`User ${discordId} attempted to vote beyond limit: ${currentVotes}/${voteLimit}`);
      return NextResponse.json(
        { error: `You have reached your voting limit of ${voteLimit} votes for your role` },
        { status: 403 }
      );
    }

    // Проверяем, голосовал ли пользователь за этот арт
    const { data: existingVote, error: voteCheckError } = await supabase
      .from("votes")
      .select("id")
      .eq("artwork_id", artworkId)
      .eq("discord_id", discordId)
      .single();

    if (voteCheckError && voteCheckError.code !== "PGRST116") {
      console.error("Error checking existing vote:", voteCheckError);
      return NextResponse.json({ error: "Failed to check vote status" }, { status: 500 });
    }

    if (existingVote) {
      return NextResponse.json({ error: "You have already voted for this artwork" }, { status: 400 });
    }

    // Проверяем, существует ли арт и можно ли за него голосовать
    const { data: artwork, error: artworkError } = await supabase
      .from("artworks")
      .select("id, is_approved, is_hidden")
      .eq("id", artworkId)
      .single();

    if (artworkError || !artwork) {
      console.error("Error fetching artwork:", artworkError);
      return NextResponse.json({ error: "Artwork not found" }, { status: 404 });
    }

    if (!artwork.is_approved || artwork.is_hidden) {
      return NextResponse.json({ error: "Artwork is not approved or is hidden" }, { status: 403 });
    }

    // Вставляем запись в таблицу votes
    const { error: insertError } = await supabase
      .from("votes")
      .insert({ artwork_id: artworkId, discord_id: discordId });

    if (insertError) {
      console.error("Error inserting vote:", insertError);
      return NextResponse.json({ error: "Failed to record vote" }, { status: 500 });
    }

    // Получаем обновленное количество голосов
    const { count: updatedCount, error: updatedCountError } = await supabase
      .from("votes")
      .select("*", { count: "exact" })
      .eq("artwork_id", artworkId);

    if (updatedCountError) {
      console.error("Error counting votes after insertion:", updatedCountError);
      return NextResponse.json({ error: "Failed to count votes" }, { status: 500 });
    }

    return NextResponse.json({ votes: updatedCount || 0 }, { status: 200 });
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
    const { data: existingVote, error: voteCheckError } = await supabase
      .from("votes")
      .select("id")
      .eq("artwork_id", artworkId)
      .eq("discord_id", discordId)
      .single();

    if (voteCheckError && voteCheckError.code !== "PGRST116") {
      console.error("Error checking existing vote:", voteCheckError);
      return NextResponse.json({ error: "Failed to check vote status" }, { status: 500 });
    }

    if (!existingVote) {
      return NextResponse.json({ error: "You have not voted for this artwork" }, { status: 400 });
    }

    // Удаляем голос
    const { error: deleteError } = await supabase
      .from("votes")
      .delete()
      .eq("artwork_id", artworkId)
      .eq("discord_id", discordId);

    if (deleteError) {
      console.error("Error deleting vote:", deleteError);
      return NextResponse.json({ error: "Failed to remove vote" }, { status: 500 });
    }

    // Получаем обновленное количество голосов
    const { count: updatedCount, error: updatedCountError } = await supabase
      .from("votes")
      .select("*", { count: "exact" })
      .eq("artwork_id", artworkId);

    if (updatedCountError) {
      console.error("Error counting votes after deletion:", updatedCountError);
      return NextResponse.json({ error: "Failed to count votes" }, { status: 500 });
    }

    return NextResponse.json({ votes: updatedCount || 0 }, { status: 200 });
  } catch (error) {
    console.error("Error in vote-art DELETE route:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}