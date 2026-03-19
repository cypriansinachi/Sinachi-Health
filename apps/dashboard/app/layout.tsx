import type { Metadata } from "next";
import { ThemeProvider } from "@aura/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aura Health Dashboard",
  description: "Aura Health Medical Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased font-sans" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
