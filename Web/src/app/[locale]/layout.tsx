import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/components/ThemeProvider';
import "./globals.css";

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  return (
    <html lang={locale} className="dark">
      <body className="bg-zinc-50 dark:bg-black antialiased">
        <ThemeProvider>
          <NextIntlClientProvider messages={messages}>
            {children}

            <Toaster
              position="bottom-right"
              richColors
              closeButton
              theme="system"
            />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
