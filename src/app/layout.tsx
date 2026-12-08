import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SavedFindsProvider } from "@/context/SavedFindsContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SavedDrawer } from "@/components/SavedDrawer";
import { SearchModal } from "@/components/SearchModal";
import { ToastContainer } from "@/components/ToastContainer";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CATASTROPHY — Editorial Cat Lifestyle & Curated Design",
  description:
    "An editorial cat lifestyle magazine and curated Amazon design storefront inspired by quiet architecture, tactile materials, and living well with felines.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#FAF8F5] font-sans text-[#1C1C1C] antialiased selection:bg-[#C86D51]/20 selection:text-[#1C1C1C]">
        <SavedFindsProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <SavedDrawer />
          <SearchModal />
          <ToastContainer />
        </SavedFindsProvider>
      </body>
    </html>
  );
}
