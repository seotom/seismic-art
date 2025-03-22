import { createClient } from "@supabase/supabase-js";

export interface Artwork {
  id: number;
  title: string;
  description: string;
  image: string;
  username: string;
  isApproved: boolean;
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function getArtworks(): Promise<Artwork[]> {
  try {
    const { data: artworks, error } = await supabase
      .from("artworks")
      .select("*")
      .eq("is_approved", true)
      .order("id", { ascending: false });

    console.log("Raw artworks from Supabase:", artworks);
    if (error) throw error;

    const mappedArtworks = (artworks || []).map((artwork) => ({
      ...artwork,
      image: artwork.image_url,
    })) as Artwork[];
    console.log("Mapped artworks for home page:", mappedArtworks);

    return mappedArtworks;
  } catch (error) {
    console.error("Error reading artworks:", error);
    return [];
  }
}