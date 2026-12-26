'use client';

import { ClerkProvider } from '@clerk/nextjs';
import type { ReactNode } from 'react';
import { IdentifyOnSignIn } from './IdentifyOnSignIn';

export function MarketingClerk({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactNode;
}) {
  if (!enabled) return children;
  return (
    <ClerkProvider>
      <IdentifyOnSignIn />
      {children}
    </ClerkProvider>
  );
}
