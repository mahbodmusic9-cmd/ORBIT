import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "ORBIT — Your Digital Command Center",
  description:
    "ORBIT is a premium digital command center for Windows and Android. Notes, files, calendar, finance, devices and AI in one calm workspace.",
  applicationName: "ORBIT",
  keywords: ["ORBIT", "command center", "productivity", "Windows", "Android", "AI assistant"],
};

export const viewport: Viewport = {
  themeColor: "#0A1531",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Vazirmatn:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
