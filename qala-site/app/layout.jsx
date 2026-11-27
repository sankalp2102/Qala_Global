import "@fontsource/marcellus/400.css";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/500.css";
import "@fontsource/figtree/600.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/yrsa/400.css";
import "swiper/css";
import "swiper/css/pagination";
import "./globals.css";
import Footer from "@/components/Footer";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import Reveal from "@/components/Reveal";
import QuickView from "@/components/QuickView";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.qala.global";

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Qala Global", template: "%s – Qala Global" },
  description: "Qala is a luxury fashion platform showcasing independent contemporary designers who are changing the narrative of how India dresses the world.",
  openGraph: { siteName: "Qala Global", type: "website" },
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Marks that JavaScript is on, so fade-in effects only hide content when they can also reveal it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <CurrencyProvider>
          {children}
          <Footer />
        </CurrencyProvider>
        <Reveal />
        <QuickView />
      </body>
    </html>
  );
}
