import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "The Gaming Invitational",
  description: "The ultimate birthday gaming league",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-[#0a0a0a] text-[#e8ffe8]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="text-center py-4 text-[#3a5e3a] text-xs tracking-widest">
          THE GAMING INVITATIONAL
        </footer>
      </body>
    </html>
  );
}
