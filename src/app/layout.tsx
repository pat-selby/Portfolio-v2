import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const editorial = Instrument_Serif({
  variable: "--font-editorial",
  weight: "400",
  style: "italic",
  subsets: ["latin"],
});

const description =
  "Explore Patrick Selby’s software projects and security research, from a Windows QR reader to a study of how machine learning models detect phishing links.";

export const metadata: Metadata = {
  metadataBase: new URL("https://patrickselby.vercel.app"),
  title: "Patrick Selby",
  description,
  openGraph: {
    title: "Patrick Selby",
    description,
    url: "/",
    siteName: "Patrick Selby",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Patrick Selby",
    description,
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${editorial.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
