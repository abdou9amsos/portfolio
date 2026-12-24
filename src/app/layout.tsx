import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { BOOT } from "@/lib/boot";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-space" });
const body = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Abderrahmane Megamez | Network Engineer Student",
  description:
    "Portfolio of Abderrahmane Megamez, a Computer Science student at USTHB focused on networking, IT operations, and building practical software that simplifies everyday workflows.",
  // Stops phones turning the written address into a default-mail-app link.
  formatDetection: { email: false },
};
export const viewport: Viewport = { themeColor: "#030817" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The boot script changes data-mode before React sees the page, on purpose.
    <html lang="en" data-mode="flow" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
