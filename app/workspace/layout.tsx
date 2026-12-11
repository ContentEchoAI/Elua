import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { pageMetadata } from '@/lib/content';

export const metadata: Metadata = pageMetadata(
  'Elua Workspace — Turn your business photos into ready-to-post content',
  'Upload a job photo. Elua writes the caption, CTA, DM reply, and hashtags. Your first post is free and nothing posts without your approval.',
  '/workspace'
);

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ClerkProvider>{children}</ClerkProvider>;
}
