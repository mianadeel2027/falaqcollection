import type { SocialLink, SocialPlatform } from "@/lib/social";
import { socialLabel } from "@/lib/social";
import {
  InstagramIcon, FacebookIcon, TiktokIcon, YoutubeIcon, PinterestIcon, XIcon, ThreadsIcon, LinkedinIcon, SnapchatIcon, WhatsAppIcon, Globe,
} from "@/components/ui/icons";

const ICONS: Record<SocialPlatform, (p: { className?: string }) => React.ReactNode> = {
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  tiktok: TiktokIcon,
  youtube: YoutubeIcon,
  pinterest: PinterestIcon,
  x: XIcon,
  threads: ThreadsIcon,
  linkedin: LinkedinIcon,
  snapchat: SnapchatIcon,
  whatsapp: ({ className }) => <WhatsAppIcon className={className ?? "size-5"} />,
  other: ({ className }) => <Globe className={className ?? "size-5"} strokeWidth={1.6} />,
};

/** Round icon links for the store's social profiles, in the order set in admin. */
export default function SocialIcons({ links, linkClassName, className = "flex flex-wrap gap-2" }: { links: SocialLink[]; linkClassName: string; className?: string }) {
  if (links.length === 0) return null;
  return (
    <ul className={className} aria-label="Social media">
      {links.map(({ platform, url }, i) => {
        const Icon = ICONS[platform];
        return (
          <li key={`${platform}-${i}`}>
            <a href={url} target="_blank" rel="noopener noreferrer me" aria-label={socialLabel(platform)} title={socialLabel(platform)} className={linkClassName}>
              <Icon />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
