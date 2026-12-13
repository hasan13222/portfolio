import { Inter } from "next/font/google";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

// Base for resolving relative metadata URLs (e.g. og:image). Set NEXT_PUBLIC_SITE_URL to the
// production domain; on Vercel, the project's production domain is the fallback.
// Empty or malformed values fall through instead of crashing the build.
function resolveSiteUrl() {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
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
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className="bg-white font-sans text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <Providers>
          <Navbar />
          <main id="top" className="mx-auto max-w-5xl px-6">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
