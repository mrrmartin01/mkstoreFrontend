import React from "react";
import { Toaster } from "@/components/ui/toaster";
import type { Metadata } from "next";
import { IBM_Plex_Mono as MonoFont } from "next/font/google";

import "../styles/globals.css";
import { _siteConfig } from "@/config/site";
import CustomProvider from "@/redux/reduxProvider";
import { AuthInitializer } from "./providers";
import { ThemeProvider } from "@/context/theme/theme-provider";

const monoFont = MonoFont({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: _siteConfig.name,
  description: _siteConfig.desc,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
};

const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem("mk-store-theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var theme = stored === "dark" || stored === "light"
      ? stored
      : (prefersDark ? "dark" : "light");
    var root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    root.style.colorScheme = theme;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${monoFont.variable} font-sans antialiased`}>
        <ThemeProvider>
          <CustomProvider>
            <AuthInitializer>{children}</AuthInitializer>
          </CustomProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
