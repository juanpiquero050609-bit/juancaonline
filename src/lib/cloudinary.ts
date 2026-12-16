import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export { cloudinary };

/** Sube una imagen (data URL base64 o buffer) a Cloudinary y devuelve la URL segura. */
export async function uploadImage(data: string | Buffer, opts: { folder?: string; public_id?: string } = {}) {
  const res = await cloudinary.uploader.upload(data, {
    folder: opts.folder ?? "juancarlitos",
    public_id: opts.public_id,
    resource_type: "image",
    transformation: [{ quality: "auto", fetch_format: "auto" }],
  });
  return { url: res.secure_url, publicId: res.public_id };
}
