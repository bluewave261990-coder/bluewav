import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { AudioPlayerProvider } from '@/components/media/AudioPlayerContext';
import { StickyAudioPlayer } from '@/components/media/StickyAudioPlayer';
import { PwaRegister } from '@/components/layout/PwaRegister';
import '../globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Blue Waves Music Studio — Where Music Comes to Life',
    template: '%s | Blue Waves Music Studio',
  },
  description:
    'Professional Music Production, Recording Studio, and Music Academy. Create. Record. Learn. Inspire.',
  manifest: '/manifest.json',
  openGraph: {
    title: 'Blue Waves Music Studio',
    description: 'Professional Music Production, Recording Studio, and Music Academy.',
    type: 'website',
    locale: 'en_IN',
  },
};

export const viewport: Viewport = {
  themeColor: '#0066FF',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700&family=Montserrat:wght@600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-bw-midnight text-white antialiased">
        <NextIntlClientProvider messages={messages}>
          <AudioPlayerProvider>
            {children}
            <StickyAudioPlayer />
            <PwaRegister />
          </AudioPlayerProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
