import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { TRADES } from '@/lib/content';
import { AddToHomeScreenButton } from './InstallPrompt';

export const ELUA_INSTAGRAM_URL = 'https://www.instagram.com/elua.app/';
export const ELUA_FACEBOOK_URL =
  'https://www.facebook.com/profile.php?id=61590281704180';

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <Link href="/" className="flex items-center gap-3">
        <Image
          src="/elua-favicon.png"
          alt="Elua"
          width={44}
          height={44}
          className="rounded-2xl"
          priority
        />
        <div>
          <p className="font-serif text-base font-semibold leading-none sm:text-lg">
            elua
          </p>
          <p className="mt-1 hidden text-xs text-[#F6F1E7]/50 sm:block">
            Photo-to-post workspace
          </p>
        </div>
      </Link>

      <nav className="flex items-center gap-3 text-xs font-semibold sm:gap-6">
        <Link
          href="/pricing"
          className="text-[#F6F1E7]/70 transition hover:text-[#F6F1E7]"
        >
          Pricing
        </Link>
        <Link
          href="/about"
          className="hidden text-[#F6F1E7]/70 transition hover:text-[#F6F1E7] sm:inline"
        >
          About
        </Link>
        <Link
          href="/#try-it-free"
          className="rounded-full bg-[#F2705B] px-4 py-2 text-white transition hover:bg-[#e4614c]"
        >
          Try it free
        </Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  const link = 'text-[#F6F1E7]/70 transition hover:text-[#F6F1E7]';
  return (
    <footer className="mt-16 border-t border-[#F6F1E7]/10 py-10 text-sm">
      <p className="font-serif text-lg font-semibold">elua</p>
      <p className="mt-1 text-[#F6F1E7]/50">Photo-to-post workspace</p>
      <nav aria-label="Social" className="mt-4 flex items-center gap-2">
        <a
          href={ELUA_INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Elua on Instagram, opens in a new tab"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F6F1E7]/15 text-[#F6F1E7]/70 transition hover:border-[#F6F1E7]/40 hover:text-[#F6F1E7]"
        >
          <InstagramIcon />
        </a>
        <a
          href={ELUA_FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Elua on Facebook, opens in a new tab"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F6F1E7]/15 text-[#F6F1E7]/70 transition hover:border-[#F6F1E7]/40 hover:text-[#F6F1E7]"
        >
          <FacebookIcon />
        </a>
      </nav>
      <AddToHomeScreenButton
        className={`${link} mt-3 block cursor-pointer bg-transparent p-0 text-left font-[inherit]`}
      />

      <div className="mt-6 grid gap-6 sm:grid-cols-3">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
            Elua
          </p>
          <ul className="space-y-1.5">
            <li><Link href="/#try-it-free" className={link}>Try it free</Link></li>
            <li><Link href="/workspace" className={link}>Workspace</Link></li>
            <li><Link href="/pricing" className={link}>Pricing</Link></li>
            <li><Link href="/caption-packs" className={link}>Caption packs</Link></li>
            <li><Link href="/about" className={link}>About</Link></li>
            <li><Link href="/contact" className={link}>Contact</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
            Made for
          </p>
          <ul className="space-y-1.5">
            <li>
              <Link href="/for" className={link}>
                All trades
              </Link>
            </li>
            <li>
              <Link href="/for/plumbing" className={link}>
                Plumbers
              </Link>
            </li>
            <li>
              <Link href="/for/landscaping" className={link}>
                Landscapers
              </Link>
            </li>
            <li>
              <Link href="/for/roofing" className={link}>
                Roofers
              </Link>
            </li>
            <li>
              <Link href="/for/auto-detailing" className={link}>
                Auto detailers
              </Link>
            </li>
            <li>
              <Link href="/for/hvac" className={link}>
                HVAC
              </Link>
            </li>
            <li>
              <Link href="/for/house-cleaning" className={link}>
                House cleaners
              </Link>
            </li>
            <li>
              <Link href="/#trades" className={link}>
                Every service business
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
            Legal
          </p>
          <ul className="space-y-1.5">
            <li><Link href="/privacy" className={link}>Privacy</Link></li>
            <li><Link href="/terms" className={link}>Terms</Link></li>
          </ul>
        </div>
      </div>

      <div className="mt-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
          Trades
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
          {TRADES.map((t) => (
            <li key={t.slug}>
              <Link href={`/for/${t.slug}`} className={link}>
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-8 text-xs text-[#F6F1E7]/50">
        ¿Hablas español? Elua responde en español.
      </p>
    </footer>
  );
}

/** Dark-teal page frame matching the homepage. */
export function PageShell({
  children,
  narrow = true,
}: {
  children: ReactNode;
  narrow?: boolean;
}) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#092B33] text-[#F6F1E7]">
      <div className="pointer-events-none absolute left-[-14rem] top-36 h-72 w-72 rounded-full bg-[#F2705B]/10 blur-[160px]" />
      <div className="pointer-events-none absolute right-[-20rem] top-52 h-96 w-96 rounded-full bg-[#1A6B7D]/20 blur-[160px]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <SiteHeader />
        <div className={`flex-1 py-12 sm:py-16 ${narrow ? 'mx-auto w-full max-w-3xl' : ''}`}>
          {children}
        </div>
        <SiteFooter />
      </div>
    </main>
  );
}
