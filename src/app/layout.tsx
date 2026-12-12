import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { getSiteContent } from "@/lib/site-content-server";
import { cmsMediaUrl, cmsValue } from "@/lib/site-content";
import "./globals.css";

const jakarta = localFont({
    src: "../../public/fonts/PlusJakartaSans.ttf",
    variable: "--font-jakarta",
    display: "swap",
    weight: "200 800",
});
export async function generateMetadata(): Promise<Metadata> {
    const content = await getSiteContent();
    const suffix = cmsValue(content, "seo.default.suffix", "SMA Widya Darma").trim() || "SMA Widya Darma";
    const description = cmsValue(content, "seo.default.description", "Website resmi SMA Widya Darma Surabaya.");
    const icon = cmsMediaUrl(cmsValue(content, "school.favicon", "")) || "/icon.png";
    const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL;
    const metadataBase = siteOrigin && URL.canParse(siteOrigin) ? new URL(siteOrigin) : undefined;
    return {
        title: { default: suffix, template: `%s - ${suffix}` },
        description,
        metadataBase,
        icons: { icon },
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
