import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/providers";
import { Header } from "@/components/layout/header";
import { CoachMark } from "@/components/ui/coach-mark";
import { HelpLauncher } from "@/components/layout/help-launcher";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const monoCode = JetBrains_Mono({
  variable: "--font-mono-code",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "NestHunt — Find your next home",
  description:
    "Search homes for sale and rent on an interactive map. Filters, geospatial search, and saved favorites.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${monoCode.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-sand-50 text-earth-900">
        <Providers>
          <Header />
          {children}
          <CoachMark />
          <HelpLauncher />
        </Providers>
      </body>
    </html>
  );
}
