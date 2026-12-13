import type { MetadataRoute } from 'next';

/**
 * Installed from the home screen, Elua opens the workspace full screen.
 * Scope stays `/` so pricing, account, and the rest of the site still work
 * inside that window. Icon files are the existing logo mark.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Elua',
    short_name: 'Elua',
    description:
      'Upload a job photo. Elua writes the Instagram or Facebook caption, CTA, DM reply, and hashtags.',
    id: '/',
    start_url: '/workspace',
    scope: '/',
    display: 'standalone',
    background_color: '#092B33',
    theme_color: '#092B33',
    lang: 'en',
    prefer_related_applications: false,
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
