import type { Metadata } from "next";
import { Inter } from 'next/font/google';
import { ThemeProvider } from "../../components/theme/ThemeProvider";
import { ModalManager } from "../../components/modals/ModalManager";
import "./globals.css";
import {NextIntlClientProvider} from 'next-intl';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import {getMessages} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '../../i18n/routing';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});


export const metadata: Metadata = {
  title: "Sinachi Health",
  description: "Connected care for patients, doctors, hospitals, pharmacies and labs.",
};

export default async function RootLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}>) {
  const { locale } = await params;
  if (!(routing.locales as readonly string[]).includes(locale)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html lang={locale} className={`${inter.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <NextIntlClientProvider messages={messages}>
            <NuqsAdapter>
              {children}
              <ModalManager />
            </NuqsAdapter>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
