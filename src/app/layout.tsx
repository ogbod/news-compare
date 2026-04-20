import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "News Compare",
  description: "Top world stories compared across outlets",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
