'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  INSTALL_DISMISS_KEY,
  INSTALL_POST_FINISHED_EVENT,
  INSTALL_POST_FINISHED_KEY,
  hasFinishedInstallPost,
  installGuide,
  shouldShowInstallCard,
  type InstallGuide,
} from '@/lib/installHelp';

const DISMISS_KEY = INSTALL_DISMISS_KEY;
const OPEN_EVENT = 'elua-add-to-home';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

type IosNavigator = Navigator & { standalone?: boolean };

function standaloneMatches(): boolean {
  if (window.matchMedia('(display-mode: standalone)').matches) return true;
  if (window.matchMedia('(display-mode: fullscreen)').matches) return true;
  return (window.navigator as IosNavigator).standalone === true;
}

function subscribeStandalone(onChange: () => void) {
  const queries = [
    window.matchMedia('(display-mode: standalone)'),
    window.matchMedia('(display-mode: fullscreen)'),
  ];
  for (const query of queries) query.addEventListener('change', onChange);
  window.addEventListener('appinstalled', onChange);
  return () => {
    for (const query of queries) query.removeEventListener('change', onChange);
    window.removeEventListener('appinstalled', onChange);
  };
}

function serverStandalone(): boolean {
  return false;
}

function useRunningStandalone(): boolean {
  return useSyncExternalStore(
    subscribeStandalone,
    standaloneMatches,
    serverStandalone
  );
}

function isAppleMobile(): boolean {
  const ua = window.navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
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

function finishedPost(): boolean {
  try {
    return hasFinishedInstallPost(window.localStorage);
  } catch {
    return false;
  }
}

function canShowInstallCard(): boolean {
  return shouldShowInstallCard({
    dismissed: wasDismissed(),
    standalone: standaloneMatches(),
    finishedPost: finishedPost(),
    appleMobile: isAppleMobile(),
    android: isAndroid(),
    compactViewport: isCompactViewport(),
  });
}

export function markInstallPostFinished(): void {
  try {
    window.localStorage.setItem(INSTALL_POST_FINISHED_KEY, '1');
  } catch {
    // Private mode can block storage. The in-memory event still opens the card.
  }
  window.dispatchEvent(new Event(INSTALL_POST_FINISHED_EVENT));
}

function rememberDismissed(): void {
  try {
    window.localStorage.setItem(DISMISS_KEY, '1');
  } catch {
    // Private mode can block storage. The card still closes for this visit.
  }
}

function currentGuide(): InstallGuide {
  return installGuide({
    userAgent: window.navigator.userAgent,
    ios: isAppleMobile(),
  });
}

const actionButtonClass =
  'min-h-11 rounded-full bg-[#F2705B] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e4614c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F1E7]';

const quietButtonClass =
  'min-h-11 rounded-full px-3 py-2 text-xs font-semibold text-[#F6F1E7]/70 transition hover:text-[#F6F1E7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F1E7]';

/**
 * Opens the browser install dialog when we captured beforeinstallprompt.
 * Otherwise opens the steps sheet. Never returns without one of those,
 * except when Elua is already running standalone.
 */
async function openAddToHomeScreen(
  deferredRef: { current: BeforeInstallPromptEvent | null },
  setGuide: (guide: InstallGuide | null) => void,
  setShowCard: (show: boolean) => void
) {
  try {
    if (standaloneMatches()) {
      setShowCard(false);
      setGuide(null);
      return;
    }

    const promptEvent = deferredRef.current;
    if (
      !isAppleMobile() &&
      promptEvent &&
      typeof promptEvent.prompt === 'function'
    ) {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        deferredRef.current = null;
        if (choice.outcome === 'accepted') {
          rememberDismissed();
          setShowCard(false);
          setGuide(null);
        }
        return;
      } catch (error) {
        console.error('Add to Home Screen failed', error);
        deferredRef.current = null;
      }
    }

    setGuide(currentGuide());
  } catch (error) {
    console.error('Add to Home Screen failed', error);
    try {
      setGuide(currentGuide());
    } catch (guideError) {
      console.error('Add to Home Screen steps failed', guideError);
    }
  }
}

export function AddToHomeScreenButton({ className }: { className?: string }) {
  const standalone = useRunningStandalone();
  if (standalone) return null;

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        window.dispatchEvent(new Event(OPEN_EVENT));
      }}
    >
      Add Elua to Home Screen
    </button>
  );
}

export function InstallPrompt() {
  const standalone = useRunningStandalone();
  const [showCard, setShowCard] = useState(false);
  const [guide, setGuide] = useState<InstallGuide | null>(null);
  const deferredRef = useRef<BeforeInstallPromptEvent | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (standalone) return;

    if (
      process.env.NODE_ENV === 'production' &&
      'serviceWorker' in window.navigator
    ) {
      window.navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .catch((error: unknown) => {
          console.error('Elua service worker registration failed', error);
        });
    }

    const onBeforeInstall = (event: Event) => {
      if (standaloneMatches()) return;
      event.preventDefault();
      deferredRef.current = event as BeforeInstallPromptEvent;
    };

    const onOpen = () => {
      void openAddToHomeScreen(deferredRef, setGuide, setShowCard);
    };

    const onPostFinished = () => {
      if (canShowInstallCard()) setShowCard(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener(OPEN_EVENT, onOpen);
    window.addEventListener(INSTALL_POST_FINISHED_EVENT, onPostFinished);

    const timer = window.setTimeout(() => {
      if (canShowInstallCard()) setShowCard(true);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener(INSTALL_POST_FINISHED_EVENT, onPostFinished);
    };
  }, [standalone]);

  useEffect(() => {
    if (!guide) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setGuide(null);
    };
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [guide]);

  if (standalone) return null;

  return (
    <>
      {showCard ? (
        <div
          role="region"
          aria-label="Add Elua to Home Screen"
          className="relative z-40 mx-auto mt-4 mb-[max(0.75rem,env(safe-area-inset-bottom))] w-[calc(100%-1.5rem)] max-w-md rounded-2xl border border-[#F6F1E7]/15 bg-[#101D20] p-3 text-[#F6F1E7] shadow-lg shadow-black/40 print:hidden"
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
                Add Elua to your home screen
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#F6F1E7]/75">
                It opens full screen, with the Elua icon.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className={actionButtonClass}
                  onClick={() => {
                    void openAddToHomeScreen(deferredRef, setGuide, setShowCard);
                  }}
                >
                  Add Elua to Home Screen
                </button>
                <button
                  type="button"
                  className={quietButtonClass}
                  onClick={() => {
                    rememberDismissed();
                    setShowCard(false);
                  }}
                >
                  Not now
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      {guide ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center sm:p-3 print:hidden"
          onClick={() => setGuide(null)}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-elua-home-title"
            tabIndex={-1}
            className="w-full max-w-md rounded-2xl border border-[#F6F1E7]/15 bg-[#101D20] p-5 text-[#F6F1E7] shadow-lg shadow-black/40 outline-none"
            onClick={(event) => event.stopPropagation()}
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
                <h2
                  id="add-elua-home-title"
                  className="font-serif text-xl font-semibold leading-snug"
                >
                  Add Elua to Home Screen
                </h2>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[#F6F1E7]/80">
                  {guide.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <button
                  type="button"
                  className={`${quietButtonClass} mt-4`}
                  onClick={() => setGuide(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
