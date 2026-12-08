/** Falaq Collection horizontal logo (from the brand guide), drawn inline so it uses the site's loaded fonts. */
export default function Logo({ variant = "light", className = "", logoUrl }: { variant?: "light" | "dark"; className?: string; logoUrl?: string | null }) {
  if (logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logoUrl} alt="Falaq Collection" className={className} />;
  }
  const thread = variant === "light" ? "#753E50" : "#F8F4ED";
  const thread2 = variant === "light" ? "#753E50" : "#D9BDB5";
  const word = variant === "light" ? "#753E50" : "#F8F4ED";
  const sub = variant === "light" ? "#39302F" : "#D9BDB5";
  return (
    <svg viewBox="0 0 280 84" role="img" aria-label="Falaq Collection" className={className}>
      <g transform="translate(0 4) scale(1.15)">
        <path d="M28.47 12.07A17 17 0 1 0 45.83 35.21A14.5 14.5 0 0 1 28.47 12.07Z" fill="#C6A16A" />
        <path d="M47 7.5C48.21 11.79 48.21 11.79 52.5 13C48.21 14.21 48.21 14.21 47 18.5C45.79 14.21 45.79 14.21 41.5 13C45.79 11.79 45.79 11.79 47 7.5Z" fill="#C6A16A" />
        <path d="M5 47c9-9 18 5 28-1s15-14 26-8" fill="none" stroke={thread} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M9 54c9-7 17 4 27-1s14-10 22-6" fill="none" stroke={thread2} strokeWidth="1.4" strokeLinecap="round" />
      </g>
      <text x="86" y="50" fontFamily="var(--font-cormorant), 'Cormorant Garamond', Garamond, serif" fontWeight="600" fontSize="46" letterSpacing="7" fill={word}>
        FALAQ
      </text>
      <text x="88" y="72" fontFamily="var(--font-dm-sans), 'DM Sans', Arial, sans-serif" fontWeight="500" fontSize="11" letterSpacing="7.6" fill={sub}>
        COLLECTION
      </text>
    </svg>
  );
}
