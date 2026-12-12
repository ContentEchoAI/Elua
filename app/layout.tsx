import { Analytics } from '@vercel/analytics/react';
import type { Metadata } from 'next';
import './globals.css';

const title = 'Elua — Social media posts for service businesses';
const description =
  'Social media posts for service businesses, written from your job photos. See monthly plans, or a website refresh for local businesses. First post is free.';

const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL('https://www.eluaapp.com'),
  title,
  description,
  openGraph: {
    title,
    description,
    url: 'https://www.eluaapp.com/',
    siteName: 'Elua',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Elua — social media posts for service businesses',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/og-image.png'],
  },
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}