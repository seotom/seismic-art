// src/app/api/upload-art/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Artwork } from "@/lib/data";
import sharp from "sharp";
import { MAX_ARTWORKS } from "@/lib/constants"; // Импорт константы

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const discordUsername = formData.get("discord_username") as string;

    if (!file || !title || !description || !discordUsername) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    // Проверка размера файла
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > 5) {
      return NextResponse.json({ error: "File size exceeds 5 MB limit. Try to compress it." }, { status: 400 });
    }

    const { count, error: countError } = await supabase
      .from("artworks")
      .select("*", { count: "exact", head: true })
      .eq("username", discordUsername);

    if (countError) {
      console.error("Error counting artworks:", countError);
      throw countError;
    }

    if ((count ?? 0) >= MAX_ARTWORKS) {
      return NextResponse.json(
        { error: `You have reached the maximum limit of ${MAX_ARTWORKS} artworks` },
        { status: 400 }
      );
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const compressedImage = await sharp(fileBuffer)
      .webp({ quality: 80 })
      .toBuffer();

    const fileName = `${Date.now()}-${file.name.split(".")[0]}.webp`;

    const { error: uploadError } = await supabase.storage
      .from("artworks")
      .upload(fileName, compressedImage, {
        contentType: "image/webp",
      });

    if (uploadError) {
      console.error("Upload error details:", uploadError);
      throw uploadError;
    }

    const { data: publicUrlData } = supabase.storage
      .from("artworks")
      .getPublicUrl(fileName);

    const { data: artworkData, error: insertError } = await supabase
      .from("artworks")
      .insert({
        image_url: publicUrlData.publicUrl,
        title,
        description,
        username: discordUsername,
        is_approved: false,
        is_hidden: false,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert error details:", insertError);
      throw insertError;
    }

    const newArtwork: Artwork = artworkData;

    return NextResponse.json({ message: "Artwork uploaded successfully", artwork: newArtwork });
  } catch (error) {
    console.error("Error uploading artwork:", error);
    return NextResponse.json({ error: "Failed to upload artwork" }, { status: 500 });
  }
}