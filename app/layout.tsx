import type { Metadata, Viewport } from "next";
import { Google_Sans_Flex } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const googleSansFlex = Google_Sans_Flex({
  variable: "--font-google-sans-flex",
  subsets: ["latin"],
  axes: ["wdth", "ROND"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Bonk Big Word",
  description: "Why say lot word when few word do trick?",
  openGraph: {
    title: "Bonk Big Word",
    description: "Why say lot word when few word do trick?",
    type: "website",
    locale: "en_US",
    siteName: "Bonk Big Word",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bonk Big Word",
    description: "Why say lot word when few word do trick?",
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#f1eeff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={googleSansFlex.variable}>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
