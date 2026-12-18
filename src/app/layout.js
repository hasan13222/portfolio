import { Inter, Space_Grotesk } from "next/font/google";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SkipLink from "@/components/SkipLink";
import ChatWidget from "@/components/ChatWidget";
import { REVEAL_BOOT } from "@/lib/reveal";
import { HEAD_TIDY } from "@/lib/headTidy";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], weight: "700", variable: "--font-display" });

// Base for resolving relative metadata URLs (e.g. og:image). Set NEXT_PUBLIC_SITE_URL to the
// production domain; on Vercel, the project's production domain is the fallback, and on
// Netlify, the site's main URL (Netlify sets URL during builds).
// Empty or malformed values fall through instead of crashing the build.
function resolveSiteUrl() {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
    process.env.NETLIFY === "true" ? process.env.URL : undefined,
  ];
  for (const raw of candidates) {
    const value = raw?.trim();
    if (!value) continue;
    try {
      return new URL(/^https?:\/\//.test(value) ? value : `https://${value}`);
    } catch {
      // try the next candidate
    }
  }
  return new URL("http://localhost:3000");
}

export const metadata = {
  metadataBase: resolveSiteUrl(),
  title: "Jamil — Full Stack Web Developer",
  description: "Portfolio of Md. Jamil Hasan, a full stack developer who builds and ships complete web apps.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <head>
        {/* Before hydration: drops whitespace a host injects into <head> (src/lib/headTidy.js). */}
        <script dangerouslySetInnerHTML={{ __html: HEAD_TIDY }} />
        {/* Before the first paint: lets sections start hidden for the scroll reveal (src/lib/reveal.js). */}
        <script dangerouslySetInnerHTML={{ __html: REVEAL_BOOT }} />
      </head>
      <body className="bg-surface font-sans text-ink antialiased">
        <SkipLink />
        <Providers>
          <Navbar />
          <main id="top" className="mx-auto max-w-5xl px-5 sm:px-6">
            {children}
          </main>
          <Footer />
          <ChatWidget />
        </Providers>
      </body>
    </html>
  );
}
