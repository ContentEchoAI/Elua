import { Analytics } from '@vercel/analytics/react';
import type { Metadata } from 'next';
import './globals.css';

const title = 'Elua — Social media posts for any service business';
const description =
  'Upload a job photo. Elua writes the Instagram or Facebook caption, CTA, DM reply, and hashtags, plus ready-to-paste versions for Google Business Profile, Nextdoor, and TikTok. See monthly plans, or a website refresh for local businesses. First post is free. Nothing posts without your approval.';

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