import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { pageMetadata } from '@/lib/content';
import { IdentifyOnSignIn } from '../_components/IdentifyOnSignIn';

export const metadata: Metadata = pageMetadata(
  'Elua Workspace — Turn your business photos into ready-to-post content',
  'Upload a job photo. Elua writes the caption, CTA, DM reply, and hashtags, plus ready-to-paste versions for Google Business Profile, Nextdoor, and TikTok. Your first post is free and nothing posts without your approval.',
  '/workspace',
  { index: false, follow: true }
);

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <IdentifyOnSignIn />
      {children}
    </ClerkProvider>
  );
}
