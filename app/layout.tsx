import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Patch — IT Support",
  description: "AI-powered IT support platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-slate-50 antialiased">{children}</body>
    </html>
  );
}
