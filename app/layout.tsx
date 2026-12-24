import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wallet, Wait!",
  description: "Should I buy it? Let the crowd weigh in.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
