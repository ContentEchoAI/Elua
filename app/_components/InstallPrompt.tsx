'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

const DISMISS_KEY = 'elua-install-dismissed';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

type PromptMode = 'ios' | 'android';

type IosNavigator = Navigator & { standalone?: boolean };

function isInstalled(): boolean {
  if (window.matchMedia('(display-mode: standalone)').matches) return true;
  if (window.matchMedia('(display-mode: fullscreen)').matches) return true;
  if (window.matchMedia('(display-mode: minimal-ui)').matches) return true;
  return (window.navigator as IosNavigator).standalone === true;
}

function isAppleMobile(): boolean {
  const ua = window.navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  // iPadOS 13+ reports a desktop Mac user agent.
  return (
    window.navigator.platform === 'MacIntel' &&
    window.navigator.maxTouchPoints > 1
  );
}

function isAndroid(): boolean {
  return /Android/i.test(window.navigator.userAgent);
}

function isCompactViewport(): boolean {
  return window.matchMedia('(max-width: 820px)').matches;
}

function wasDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

function rememberDismissed(): void {
  try {
    window.localStorage.setItem(DISMISS_KEY, '1');
  } catch {
    // Private mode can block storage. The prompt still closes for this visit.
  }
}

export function InstallPrompt() {
  const [mode, setMode] = useState<PromptMode | null>(null);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null
  );

  useEffect(() => {
    if (isInstalled()) return;

    if (
      process.env.NODE_ENV === 'production' &&
      'serviceWorker' in window.navigator
    ) {
      window.navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .catch(() => {
          // Install still works from the browser menu if registration fails.
        });
    }

    const onBeforeInstall = (event: Event) => {
      if (isInstalled() || isAppleMobile()) return;
      // Desktop keeps Chrome's own install UI. On a phone, use our button
      // and don't let the browser add a second banner.
      if (!isAndroid() && !isCompactViewport()) return;
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
      if (wasDismissed()) return;
      setMode((current) => current ?? 'android');
    };

    const onInstalled = () => {
      rememberDismissed();
      setDeferred(null);
      setMode(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    const timer = window.setTimeout(() => {
      if (isInstalled() || wasDismissed() || !isAppleMobile()) return;
      setMode((current) => current ?? 'ios');
    }, 1200);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!mode) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        rememberDismissed();
        setMode(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode]);

  if (!mode) return null;

  async function onInstall() {
    if (!deferred) return;
    try {
      await deferred.prompt();
      await deferred.userChoice;
      rememberDismissed();
      setDeferred(null);
      setMode(null);
    } catch {
      setDeferred(null);
      setMode(null);
    }
  }

  function onDismiss() {
    rememberDismissed();
    setMode(null);
  }

  return (
    <div
      role="region"
      aria-label="Install Elua on your phone"
      className="fixed z-40 w-[calc(100%-1.5rem)] max-w-md rounded-2xl border border-[#F6F1E7]/15 bg-[#101D20] p-3 text-[#F6F1E7] shadow-lg shadow-black/40 left-3 right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:left-auto sm:right-4 print:hidden"
    >
      <div className="flex items-start gap-3">
        <Image
          src="/elua-favicon.png"
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 shrink-0 rounded-xl"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-snug">
            Install Elua on your phone
          </p>
          {mode === 'ios' ? (
            <p className="mt-1 text-xs leading-relaxed text-[#F6F1E7]/75">
              Tap Share, then Add to Home Screen.
            </p>
          ) : (
            <p className="mt-1 text-xs leading-relaxed text-[#F6F1E7]/75">
              Add it to your home screen.
            </p>
          )}
          <div className="mt-2 flex items-center gap-2">
            {mode === 'android' && deferred ? (
              <button
                type="button"
                onClick={onInstall}
                className="rounded-full bg-[#F2705B] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#e4614c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F1E7]"
              >
                Install
              </button>
            ) : null}
            <button
              type="button"
              onClick={onDismiss}
              className="rounded-full px-2 py-1.5 text-xs font-semibold text-[#F6F1E7]/70 transition hover:text-[#F6F1E7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F1E7]"
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
