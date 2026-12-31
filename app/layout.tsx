import type { Metadata } from "next";
import "./globals.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "VibeLink TZ",
  description: "VibeLink TZ Social, Video & Chat App",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "VibeLink TZ",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
