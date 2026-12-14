import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";

const jakarta = localFont({
    src: "../../public/fonts/PlusJakartaSans.ttf",
    variable: "--font-jakarta",
    display: "swap",
    weight: "200 800",
});
export function generateMetadata(): Metadata {
    const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL;
    const metadataBase = siteOrigin && URL.canParse(siteOrigin) ? new URL(siteOrigin) : undefined;
    return {
        title: { default: "SMA Widya Darma", template: "%s - SMA Widya Darma" },
        description: "Website resmi SMA Widya Darma Surabaya.",
        metadataBase,
        icons: { icon: "/icon.png" },
    };
}
export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html
            lang="id"
            data-scroll-behavior="smooth"
            className={`${jakarta.variable} antialiased`}
        >
            <body>
                <a href="#main-content" className="skip-link">
                    Lewati ke konten
                </a>
                {children}
                {process.env.NODE_ENV === "development" && (
                    <Script id="figma-capture-preparation" strategy="afterInteractive">{`
            if (location.hash.includes('figmacapture=')) {
              const style = document.createElement('style');
              style.textContent = 'html{scroll-behavior:auto!important}body{min-width:1440px}main div[style*="opacity"]{opacity:1!important;transform:none!important}nextjs-portal{display:none!important}';
              document.head.appendChild(style);
            }
          `}</Script>
                )}
                {process.env.NODE_ENV === "development" && (
                    <Script
                        src="https://mcp.figma.com/mcp/html-to-design/capture.js"
                        strategy="afterInteractive"
                    />
                )}
            </body>
        </html>
    );
}
