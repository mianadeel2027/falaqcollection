/** Social media platforms the admin can pick from. Shared by admin form, storefront and validation. */
export const SOCIAL_PLATFORMS = [
  { id: "instagram", label: "Instagram", placeholder: "https://www.instagram.com/…" },
  { id: "facebook", label: "Facebook", placeholder: "https://www.facebook.com/…" },
  { id: "tiktok", label: "TikTok", placeholder: "https://www.tiktok.com/@…" },
  { id: "youtube", label: "YouTube", placeholder: "https://www.youtube.com/@…" },
  { id: "pinterest", label: "Pinterest", placeholder: "https://www.pinterest.com/…" },
  { id: "x", label: "X (Twitter)", placeholder: "https://x.com/…" },
  { id: "threads", label: "Threads", placeholder: "https://www.threads.net/@…" },
  { id: "linkedin", label: "LinkedIn", placeholder: "https://www.linkedin.com/company/…" },
  { id: "snapchat", label: "Snapchat", placeholder: "https://www.snapchat.com/add/…" },
  { id: "whatsapp", label: "WhatsApp Channel", placeholder: "https://whatsapp.com/channel/…" },
  { id: "other", label: "Other website", placeholder: "https://…" },
] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]["id"];
export type SocialLink = { platform: SocialPlatform; url: string };
export const MAX_SOCIAL_LINKS = 12;

const ids = new Set<string>(SOCIAL_PLATFORMS.map((p) => p.id));

export function socialLabel(platform: SocialPlatform): string {
  return SOCIAL_PLATFORMS.find((p) => p.id === platform)?.label ?? "Link";
}

/** Reads the stored JSON safely: drops anything malformed or non-https. */
export function readSocialLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((x): x is SocialLink => Boolean(x) && typeof x === "object" && ids.has((x as SocialLink).platform) && typeof (x as SocialLink).url === "string" && /^https?:\/\//.test((x as SocialLink).url))
    .slice(0, MAX_SOCIAL_LINKS)
    .map((x) => ({ platform: x.platform, url: x.url }));
}
