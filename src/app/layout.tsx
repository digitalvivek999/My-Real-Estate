import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { CustomerAiWidget } from "@/components/ai/CustomerAiWidget";
import "./globals.css";

export const metadata: Metadata = {
  title: `${siteConfig.brandName} | Luxury Real Estate & Home Finance — Mumbai & MMR`,
  description: siteConfig.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-espresso text-ivory font-sans antialiased selection:bg-gold selection:text-espresso">
        {children}
        <CustomerAiWidget />
      </body>
    </html>
  );
}
