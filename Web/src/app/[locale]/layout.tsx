import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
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
    <html lang={locale}>
      <body className="bg-zinc-50 dark:bg-black antialiased">
        <NextIntlClientProvider messages={messages}>
          <header className="max-w-7xl mx-auto flex justify-between items-center p-8">
            <div className="font-black text-2xl tracking-tighter text-zinc-900 dark:text-white">CHECKME.</div>
            <nav className="flex gap-6 text-sm font-bold uppercase tracking-widest text-zinc-400">
              <a href="/tr" className="hover:text-blue-600 transition-colors">TR</a>
              <a href="/en" className="hover:text-blue-600 transition-colors">EN</a>
            </nav>
          </header>
          <main>{children}</main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}