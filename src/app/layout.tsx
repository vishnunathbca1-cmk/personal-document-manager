import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { ThemeProvider, Toaster } from "@/components/theme-provider";

export const metadata: Metadata = {
  title: {
    default: "DocuVault — Your personal document vault",
    template: "%s · DocuVault",
  },
  description:
    "Securely upload, organize, search and access your personal documents from one private, beautifully simple vault.",
  keywords: ["document manager", "personal documents", "secure storage", "file vault"],
  applicationName: "DocuVault",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0e17" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans">
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
