import Script from "next/script";

/** Loads Google Analytics and Meta Pixel only when their IDs are configured in admin settings. */
export default function Analytics({ gaId, pixelId }: { gaId: string | null; pixelId: string | null }) {
  const safeGa = gaId && /^G-[A-Z0-9]{4,20}$/.test(gaId) ? gaId : null;
  const safePixel = pixelId && /^\d{6,20}$/.test(pixelId) ? pixelId : null;
  return (
    <>
      {safeGa && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${safeGa}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${safeGa}');`}
          </Script>
        </>
      )}
      {safePixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${safePixel}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
