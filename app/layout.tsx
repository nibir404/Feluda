import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/lib/site";
import Fit from "@/components/v2/Fit";
import SiteNav from "@/components/v2/SiteNav";
import Interactions from "@/components/v2/Interactions";
import Mounts from "@/components/v2/Mounts";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — AI code review & agentic pentests`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: ["AI code review", "pull request review", "agentic pentest", "GitHub code review", "GitLab merge request review", "root cause analysis", "Puku"],
  openGraph: { type: "website", url: site.url, siteName: site.name, title: site.name, description: site.description },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
  alternates: { canonical: "/" },
  icons: { icon: "/paper/4T3PJCF7G1F0XX4XBWQYB5JC5K.svg" },
};

export const viewport: Viewport = { themeColor: "#10110F", width: "device-width", initialScale: 1, viewportFit: "cover" };

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${site.url}#org`, name: "Puku", url: "https://puku.sh" },
    {
      "@type": "SoftwareApplication",
      name: site.name,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      description: site.description,
      publisher: { "@id": `${site.url}#org` },
      offers: { "@type": "Offer", category: "Included with Puku Team and Enterprise plans" },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Doto:wght@400..900&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#main" className="skip">Skip to content</a>
        <Fit>
          <SiteNav />
          <main id="main">{children}</main>
        </Fit>
        <Interactions />
        <Mounts />
      </body>
    </html>
  );
}
