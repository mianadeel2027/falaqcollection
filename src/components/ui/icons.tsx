export {
  Search, User, Heart, ShoppingBag, Menu, X, ChevronRight, ChevronLeft, ChevronDown, Star, Truck, ShieldCheck, BadgeCheck,
  Wallet, Headphones, Minus, Plus, Trash2, Eye, Mail, Phone, MapPin, SlidersHorizontal, Check,
  Package, ZoomIn, RotateCcw, LogOut, LayoutDashboard, Tags, ClipboardList, Users, Settings, BarChart3, Image as ImageIcon,
  MessageSquareQuote, Printer, AlertTriangle, ExternalLink, Pencil, Upload, ArrowUp, ArrowDown, Newspaper, ArrowRight, House, Sparkles, Banknote, Globe, Rss,
} from "lucide-react";

export function WhatsAppIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.89.99 6.67 2.77a9.37 9.37 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.44 9.44m8.04-17.48A11.3 11.3 0 0 0 12.05.69C5.78.69.68 5.79.68 12.06c0 2 .52 3.96 1.52 5.69L.58 23.7l6.08-1.6a11.35 11.35 0 0 0 5.43 1.38h.01c6.27 0 11.37-5.1 11.37-11.37 0-3.04-1.18-5.9-3.33-8.04" />
    </svg>
  );
}

type P = { className?: string };
export function InstagramIcon({ className = "size-5" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}
export function FacebookIcon({ className = "size-5" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.25-1.46 1.5-1.46h1.55V4.47A20.6 20.6 0 0 0 14.3 4.3c-2.2 0-3.7 1.34-3.7 3.8v2.4H8.1v3h2.5V21h2.9Z" />
    </svg>
  );
}
export function YoutubeIcon({ className = "size-5" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.77-1.77C18.27 5 12 5 12 5s-6.27 0-7.83.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.77 1.77C5.73 19 12 19 12 19s6.27 0 7.83-.43a2.5 2.5 0 0 0 1.77-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
    </svg>
  );
}
export function TiktokIcon({ className = "size-5" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.6 3c.3 2.1 1.5 3.6 3.6 3.9v3a7 7 0 0 1-3.6-1.1v6.3a5.9 5.9 0 1 1-5.9-5.9c.3 0 .6 0 .9.1v3.1a2.8 2.8 0 1 0 2 2.7V3h3Z" />
    </svg>
  );
}
export function PinterestIcon({ className = "size-5" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.5 2 3.7 5.97 3.7 9.28c0 2 .76 3.79 2.39 4.45.27.11.5 0 .58-.29l.24-.92c.08-.29.05-.4-.17-.65-.47-.55-.77-1.27-.77-2.28 0-2.94 2.2-5.57 5.73-5.57 3.12 0 4.84 1.91 4.84 4.46 0 3.35-1.48 6.18-3.69 6.18-1.22 0-2.13-1-1.84-2.25.35-1.47 1.03-3.06 1.03-4.13 0-.95-.51-1.74-1.57-1.74-1.25 0-2.25 1.29-2.25 3.02 0 1.1.37 1.85.37 1.85l-1.5 6.35c-.44 1.88-.07 4.19-.03 4.42.02.14.2.17.28.07.12-.15 1.6-1.98 2.1-3.81l.82-3.18c.4.77 1.59 1.45 2.84 1.45 3.74 0 6.28-3.41 6.28-7.97C20.38 5.36 17.46 2 12.04 2Z" />
    </svg>
  );
}
export function XIcon({ className = "size-5" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.18h1.7L7.4 4.73H5.58l11.09 14.45Z" />
    </svg>
  );
}
export function ThreadsIcon({ className = "size-5" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <path d="M17.5 8.5C16.6 5.4 14.5 4 12.1 4 7.9 4 5.5 7 5.5 12s2.4 8 6.6 8c3.3 0 5.9-1.9 5.9-4.7 0-2.6-2.2-4-5.2-4-2.2 0-3.6 1-3.6 2.5 0 1.3 1.1 2.2 2.6 2.2 2.6 0 3.8-2.1 3.8-5.7" />
    </svg>
  );
}
export function LinkedinIcon({ className = "size-5" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.4c0-3.1-1.65-4.54-3.86-4.54-1.78 0-2.58.98-3.02 1.67V8.5h-3.38c.04.95 0 11.5 0 11.5h3.38v-6.42c0-.34.02-.69.13-.93.27-.69.89-1.4 1.93-1.4 1.36 0 1.9 1.04 1.9 2.56V20h3.38l-.46-6.6Z" />
    </svg>
  );
}
export function SnapchatIcon({ className = "size-5" }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5c2.9 0 4.8 2.1 4.8 4.9v2.2l1.7-.5c.6 0 .9.6.4 1-.6.4-1.6.7-2 1 .6 1.8 2 3.2 3.6 3.6-.2.7-1.3 1-2.4 1.2l-.3 1.2c-1-.1-2-.2-2.8.3-.9.5-1.7 1.6-3 1.6s-2.1-1.1-3-1.6c-.8-.5-1.8-.4-2.8-.3l-.3-1.2c-1.1-.2-2.2-.5-2.4-1.2 1.6-.4 3-1.8 3.6-3.6-.4-.3-1.4-.6-2-1-.5-.4-.2-1 .4-1l1.7.5V8.4c0-2.8 1.9-4.9 4.8-4.9Z" />
    </svg>
  );
}
