import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Smart Inventory Intelligence | Know your stock. Predict your sales.",
  description:
    "AI-powered inventory management platform for modern businesses. Track products, predict restock, and get smart insights.",
  keywords: "inventory management, stock tracking, sales analytics, AI insights",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" className="dark">
        <body className={`${inter.className} bg-gray-950 text-white antialiased`}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
