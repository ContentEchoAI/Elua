import { Analytics } from '@vercel/analytics/react';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.eluaapp.com'),
  title: 'Elua — Turn your business photos into ready-to-post content',
  description:
    'Upload a job photo. Elua writes the Instagram or Facebook caption, CTA, DM reply, and hashtags for landscapers, detailers, nail techs, and cleaning businesses. First post free. Nothing posts without your approval.',
  openGraph: {
    title: 'Elua — Turn your business photos into ready-to-post content',
    description:
      'Upload a photo from a job. Get the caption, CTA, DM reply, and hashtags — done.',
    url: 'https://www.eluaapp.com/',
    siteName: 'Elua',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Elua — photo-to-post workspace for service businesses',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Elua — Turn your business photos into ready-to-post content',
    description:
      'Upload a photo from a job. Get the caption, CTA, DM reply, and hashtags — done.',
    images: ['/og-image.png'],
  },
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