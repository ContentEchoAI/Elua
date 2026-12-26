'use client';

import { useUser } from '@clerk/nextjs';
import { useEffect, useRef } from 'react';
import { readClientAttribution } from './AttributionCapture';

export function IdentifyOnSignIn() {
  const { isLoaded, isSignedIn, user } = useUser();
  const identifiedFor = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user?.id) return;
    if (identifiedFor.current === user.id) return;
    identifiedFor.current = user.id;

    fetch('/api/attribution/identify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(readClientAttribution()),
    }).catch(() => {
      identifiedFor.current = null;
    });
  }, [isLoaded, isSignedIn, user?.id]);

  return null;
}
