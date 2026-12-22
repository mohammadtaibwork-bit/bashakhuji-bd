import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#1D61E7",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://bashakhuji.xyz"),
  title: {
    default: "BashaKhuji — Find Home, Mess, Sublet & Flat Rent in Bangladesh",
    template: "%s | BashaKhuji",
  },
  description:
    "Connect directly with verified house owners and tenants across Dhaka and Bangladesh. Find family flats, bachelor mess, and sublets with zero broker fees on BashaKhuji (বাসা খুঁজি).",
  keywords: [
    "BashaKhuji",
    "basha vara",
    "basha vara dhaka",
    "flat rent in dhaka",
    "mess rent bangladesh",
    "bachelor mess dhaka",
    "sublet rent dhaka",
    "house rent bangladesh",
    "বাসা ভাড়া",
    "মেস ভাড়া",
    "সাবলেট",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "BashaKhuji — Find Home, Mess & Flat in Bangladesh",
    description:
      "Connect directly with verified house owners and tenants across Bangladesh with zero broker fees.",
    url: "https://bashakhuji.xyz",
    siteName: "BashaKhuji",
    locale: "en_US",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "BashaKhuji",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function() {});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
