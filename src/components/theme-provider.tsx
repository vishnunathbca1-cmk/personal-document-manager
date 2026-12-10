"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { Toaster as Sonner } from "sonner";
import { useTheme } from "next-themes";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}

export function Toaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Sonner
      theme={(resolvedTheme as "light" | "dark" | undefined) ?? "light"}
      position="top-right"
      closeButton
      richColors
      toastOptions={{
        classNames: {
          toast: "!rounded-xl !border-border !shadow-lift !text-sm",
          description: "!text-muted-foreground",
        },
      }}
    />
  );
}
