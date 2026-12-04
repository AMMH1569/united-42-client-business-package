import { supabase } from "@/integrations/supabase/client";

const BUCKET = "product-media";
const MAX_SIZE = 10 * 1024 * 1024;

export async function uploadProductMedia(file: File, folder: string): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file");
  }
  if (file.size > MAX_SIZE) {
    throw new Error("Image must be smaller than 10MB");
  }
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(error.message);
  return `/api/media?path=${encodeURIComponent(path)}`;
}
