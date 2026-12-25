import fs from "fs";
import path from "path";
import { v2 as cloudinary } from "cloudinary";

// CLOUDINARY_URL இருந்தால் Cloudinary; இல்லையென்றால் local uploads folder
export async function saveMedia(file) {
  if (!process.env.CLOUDINARY_URL) return "/uploads/" + file.filename;
  const result = await cloudinary.uploader.upload(file.path, {
    folder: "injection-hub",
    resource_type: file.fieldname === "videos" ? "video" : "image",
    timeout: 10 * 60 * 1000,
  });
  await fs.promises.unlink(file.path).catch(() => {});
  return result.secure_url;
}

export async function deleteMedia(url) {
  try {
    if (!url.startsWith("http")) {
      await fs.promises.unlink(path.join(process.cwd(), "uploads", path.basename(url)));
      return;
    }
    const found = url.match(/\/(image|video)\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
    if (found) await cloudinary.uploader.destroy(found[2], { resource_type: found[1] });
  } catch (err) {
    console.error("Media delete failed:", err.message);
  }
}
