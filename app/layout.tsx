import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quai Explorer",
  description: "Quai Network block explorer, wallet analytics, and on-chain intelligence",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
