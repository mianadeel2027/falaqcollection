import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function s3Configured() {
  return Boolean(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY && process.env.S3_PUBLIC_URL);
}

/** Checks magic bytes so a renamed file can't pass as an image. */
function sniff(buf: Buffer): string | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "image/webp";
  if (buf.subarray(4, 12).toString().startsWith("ftypavi")) return "image/avif";
  return null;
}

function cloudinaryConfigured() {
  return Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

/** Signed upload to Cloudinary's REST API (no SDK needed). */
async function uploadToCloudinary(buf: Buffer, type: string, folder: string): Promise<string> {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME!;
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const fullFolder = `${process.env.CLOUDINARY_FOLDER ?? "falaq"}/${folder}`;
  const toSign = `folder=${fullFolder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
  const signature = createHash("sha1").update(toSign).digest("hex");
  const form = new FormData();
  form.set("file", `data:${type};base64,${buf.toString("base64")}`);
  form.set("api_key", process.env.CLOUDINARY_API_KEY!);
  form.set("timestamp", timestamp);
  form.set("folder", fullFolder);
  form.set("signature", signature);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
  const json = (await res.json()) as { secure_url?: string; error?: { message: string } };
  if (!res.ok || !json.secure_url) throw new Error(`Image upload failed: ${json.error?.message ?? res.status}`);
  return json.secure_url;
}

/**
 * Stores an uploaded image. Priority: Cloudinary (recommended, free tier) → S3-compatible storage
 * (AWS S3, Cloudflare R2…) → local /public/uploads (only for local development or a single VPS;
 * serverless hosts like Netlify do not keep local files).
 */
export async function storeImage(file: File, folder = "products"): Promise<string> {
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Image is larger than 5 MB");
  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type || !ALLOWED.has(type)) throw new Error("Only JPG, PNG, WebP or AVIF images are allowed");
  const name = `${folder}/${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${ALLOWED.get(type)}`;

  if (cloudinaryConfigured()) return uploadToCloudinary(buf, type, folder);

  if (s3Configured()) {
    const client = new S3Client({
      region: process.env.S3_REGION ?? "auto",
      endpoint: process.env.S3_ENDPOINT || undefined,
      credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
    });
    await client.send(
      new PutObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: name, Body: buf, ContentType: type, CacheControl: "public, max-age=31536000, immutable" }),
    );
    return `${process.env.S3_PUBLIC_URL!.replace(/\/$/, "")}/${name}`;
  }

  const dest = path.join(process.cwd(), "public", "uploads", name);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, buf);
  return `/uploads/${name}`;
}

/**
 * Stores an image that is already reachable at a public URL (used by the catalog import).
 * With Cloudinary configured, Cloudinary fetches the file itself; otherwise the URL is kept as is.
 */
export async function storeImageFromUrl(origin: string, filePath: string, folder = "products"): Promise<string> {
  if (!cloudinaryConfigured() || !origin) return filePath;
  const fileUrl = `${origin}${filePath}`;
  const cloud = process.env.CLOUDINARY_CLOUD_NAME!;
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const fullFolder = `${process.env.CLOUDINARY_FOLDER ?? "falaq"}/${folder}`;
  const signature = createHash("sha1").update(`folder=${fullFolder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`).digest("hex");
  const form = new FormData();
  form.set("file", fileUrl);
  form.set("api_key", process.env.CLOUDINARY_API_KEY!);
  form.set("timestamp", timestamp);
  form.set("folder", fullFolder);
  form.set("signature", signature);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
  const json = (await res.json()) as { secure_url?: string; error?: { message: string } };
  if (!res.ok || !json.secure_url) throw new Error(`Image upload failed: ${json.error?.message ?? res.status}`);
  return json.secure_url;
}
