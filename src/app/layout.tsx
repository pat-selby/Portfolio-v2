import type { Metadata } from "next";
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

const description =
  "Cybersecurity student at Grambling State who builds tools and measures them. Open to summer 2027 internships.";

export const metadata: Metadata = {
  metadataBase: new URL("https://patrickselby.vercel.app"),
  title: "Patrick Selby",
  description,
  openGraph: {
    title: "Patrick Selby",
    description,
    url: "/",
    siteName: "Patrick Selby",
    images: [{ url: "/og.png?v=2", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Patrick Selby",
    description,
    images: ["/og.png?v=2"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
