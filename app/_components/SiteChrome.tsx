import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { TRADES } from '@/lib/content';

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
          href="/workspace"
          className="rounded-full border border-[#F6F1E7]/15 bg-white/5 px-4 py-2 text-[#F6F1E7] transition hover:border-[#F6F1E7]/40"
        >
          Open Workspace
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
      <details className="mt-3 max-w-md">
        <summary className={`${link} cursor-pointer`}>
          Install on your phone
        </summary>
        <p className="mt-2 leading-relaxed text-[#F6F1E7]/70">
          On iPhone, tap Share, then Add to Home Screen. On Android, tap
          Install when Chrome offers it, or open the Chrome menu and tap
          Install app.
        </p>
      </details>

      <div className="mt-6 grid gap-6 sm:grid-cols-3">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
            Elua
          </p>
          <ul className="space-y-1.5">
            <li><Link href="/workspace" className={link}>Workspace</Link></li>
            <li><Link href="/pricing" className={link}>Pricing</Link></li>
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
