import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fanadagar — Íslenskir fánadagar",
  description: "Fáðu minnispunkta um íslenska fanadaga",
  manifest: "/manifest.json",
  themeColor: "#2563eb",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="is">
      <body>{children}</body>
    </html>
  );
}
