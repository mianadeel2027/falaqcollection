"use client";
import Image, { type ImageProps } from "next/image";

/** Inserts Cloudinary's automatic format/quality and width transforms into a delivery URL. */
function cloudinaryLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  return src.replace("/upload/", `/upload/f_auto,q_${quality ?? "auto"},c_limit,w_${width}/`);
}

export default function Img({ alt, ...props }: ImageProps) {
  const src = typeof props.src === "string" ? props.src : "";
  if (src.includes("res.cloudinary.com") && src.includes("/upload/")) {
    return <Image alt={alt} {...props} loader={cloudinaryLoader} />;
  }
  if (src.endsWith(".svg")) return <Image alt={alt} {...props} unoptimized />;
  return <Image alt={alt} {...props} />;
}
