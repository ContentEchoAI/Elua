import { Analytics } from '@vercel/analytics/react';
import type { Metadata, Viewport } from 'next';
import { jsonLdHtml, organizationJsonLd } from '@/lib/content';
import { AttributionCapture } from './_components/AttributionCapture';
import { InstallPrompt } from './_components/InstallPrompt';
import './globals.css';

const title = 'Elua — Social media posts for any service business';
const description =
  'Upload a job photo. Elua writes the Instagram or Facebook caption, CTA, DM reply, and hashtags, plus ready-to-paste versions for Google Business Profile, Nextdoor, and TikTok. First post is free. Pro is $19/month. Done-for-you starts at $179/month. Nothing posts without your approval.';

const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#092B33',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.eluaapp.com'),
  title,
  description,
  applicationName: 'Elua',
  appleWebApp: {
    capable: true,
    title: 'Elua',
    statusBarStyle: 'black',
  },
  // Next emits mobile-web-app-capable. iOS still reads the apple-prefixed tag.
  other: {
    'apple-mobile-web-app-capable': 'yes',
  },
  icons: {
    icon: [{ url: '/icon.png', sizes: '512x512', type: 'image/png' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdHtml(organizationJsonLd()),
          }}
        />
        {children}
        <AttributionCapture />
        <InstallPrompt />
        <Analytics />
      </body>
    </html>
  );
}