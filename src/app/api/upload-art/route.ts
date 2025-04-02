// src/app/api/upload-art/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Artwork } from "@/lib/data";
import sharp from "sharp";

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
        username: discordUsername, // Уже только username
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