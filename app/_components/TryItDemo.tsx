'use client';

import { SignUpButton } from '@clerk/nextjs';
import Link from 'next/link';
import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { track } from '@vercel/analytics';
import { DEMO_SAMPLES, sampleForTrade } from '@/lib/demoSamples';
import { PRICING } from '@/lib/pricing';
import { readFileAsDataUrl, readUrlAsDataUrl } from '@/lib/resizeImage';
import { findServiceTrade } from '@/lib/serviceTrades';
import { PostShowcase } from './PostShowcase';
import { TradePicker } from './TradePicker';

type DemoResult = {
  caption: string;
  facebookCaption: string;
  cta: string;
  dmReply: string;
  hashtags: string[];
  googleBusiness: string;
  nextdoor: string;
  tiktok: string;
  jobText: string;
};

type GenerateResponse = {
  error?: string;
  production_plan?: {
    caption?: string;
    facebook_caption?: string;
    cta?: string;
    dm_reply?: string;
    hashtags?: string[];
    channel_posts?: {
      google_business?: string;
      nextdoor?: string;
      tiktok?: string;
    };
  };
  best_output?: { content?: string };
  monetization?: { cta_strategy?: string };
};

function logEvent(name: string, props?: Record<string, string | number | boolean | null>) {
  track(name, props);
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, props }),
  }).catch(() => {});
}

function resultFromResponse(data: GenerateResponse, jobText: string): DemoResult | null {
  const caption =
    data.production_plan?.caption || data.best_output?.content || '';
  if (!caption.trim()) return null;
  return {
    caption,
    facebookCaption: data.production_plan?.facebook_caption || '',
    cta: data.production_plan?.cta || data.monetization?.cta_strategy || '',
    dmReply: data.production_plan?.dm_reply || '',
    hashtags: Array.isArray(data.production_plan?.hashtags)
      ? data.production_plan.hashtags.filter(Boolean)
      : [],
    googleBusiness: data.production_plan?.channel_posts?.google_business || '',
    nextdoor: data.production_plan?.channel_posts?.nextdoor || '',
    tiktok: data.production_plan?.channel_posts?.tiktok || '',
    jobText,
  };
}

export function TryItDemo({
  defaultTradeId = '',
  clerkEnabled = false,
  heading = 'Try it free',
}: {
  defaultTradeId?: string;
  clerkEnabled?: boolean;
  heading?: string;
}) {
  const initialTrade = defaultTradeId && findServiceTrade(defaultTradeId)
    ? defaultTradeId
    : '';
  const [tradeId, setTradeId] = useState(initialTrade);
  const [tradeOther, setTradeOther] = useState('');
  const [photo, setPhoto] = useState<{
    dataUrl: string;
    name: string;
    sampleId?: string;
  } | null>(null);
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');
  const [guestUsed, setGuestUsed] = useState(false);
  const [secondPhoto, setSecondPhoto] = useState<{ dataUrl: string; name: string } | null>(null);
  const [result, setResult] = useState<DemoResult | null>(null);
  const [copied, setCopied] = useState('');
  const [editingCaption, setEditingCaption] = useState(false);
  const [captionDraft, setCaptionDraft] = useState('');

  const tradeLabel =
    tradeId === 'other'
      ? tradeOther.trim()
      : findServiceTrade(tradeId)?.label || '';
  const matchingSample = tradeId ? sampleForTrade(tradeId) : undefined;

  useEffect(() => {
    try {
      if (window.localStorage.getItem('eluaGuestUsed')) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time init from localStorage
        setGuestUsed(true);
      }
    } catch {}
    fetch('/api/generate')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.guestUsed) setGuestUsed(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!loading) return undefined;
    const started = Date.now();
    const timer = window.setInterval(() => {
      setElapsed(Math.round((Date.now() - started) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [loading]);

  const canGenerate = Boolean(photo && tradeLabel && !loading && !guestUsed);

  const helper = useMemo(() => {
    if (guestUsed) {
      return result
        ? 'Your free post is ready below. Create a free account to save it and make 5 more.'
        : 'You already used the no-account try. Create a free account for 5 more posts.';
    }
    if (!photo) return 'Upload one job photo, or pick a sample if you are on a computer.';
    if (!tradeLabel) return 'Pick your trade so the caption uses the right words.';
    return 'No account needed. This can take up to about a minute.';
  }, [guestUsed, photo, result, tradeLabel]);

  async function onUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    setLoadingPhoto(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPhoto({ dataUrl, name: file.name || 'job-photo.jpg' });
      setSecondPhoto(null);
      setResult(null);
      logEvent('demo_upload');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that photo.');
    } finally {
      setLoadingPhoto(false);
    }
  }

  async function onSample(sampleId: string) {
    const sample = DEMO_SAMPLES.find((item) => item.id === sampleId);
    if (!sample) return;
    setError('');
    setLoadingPhoto(true);
    try {
      const dataUrl = await readUrlAsDataUrl(sample.file, `${sample.id}.jpg`);
      setPhoto({ dataUrl, name: `${sample.id}.jpg`, sampleId: sample.id });
      setSecondPhoto(null);
      setTradeId(sample.tradeId);
      setTradeOther('');
      setResult(null);
      logEvent('demo_photo', { trade: sample.tradeId });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the sample photo.');
    } finally {
      setLoadingPhoto(false);
    }
  }

  async function generate() {
    if (!photo || !tradeLabel) return;
    setLoading(true);
    setElapsed(0);
    setError('');
    setResult(null);
    logEvent('guest_generate', {
      source: photo.sampleId ? 'demo' : 'upload',
      trade: tradeId || 'other',
      surface: 'homepage_demo',
    });
    const jobText = photo.sampleId
      ? DEMO_SAMPLES.find((item) => item.id === photo.sampleId)?.prompt ||
        `Finished ${tradeLabel} job photo.`
      : `Finished ${tradeLabel} job photo.`;
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: jobText,
          selectedVoice: 'professional',
          goal: 'sales',
          generationMode: 'make_my_post',
          selectedOutputs: ['Instagram Carousel', 'Facebook Post'],
          businessProfile: {
            businessType: tradeLabel,
            tradeId: tradeId === 'other' ? 'other' : tradeId,
            tradeOther: tradeId === 'other' ? tradeOther : '',
            services: '',
            idealClient: '',
            mainCta: '',
          },
          uploadedImages: [
            {
              id: photo.sampleId || 'demo-upload',
              name: photo.name,
              dataUrl: photo.dataUrl,
              sourceType: 'image',
            },
            ...(secondPhoto
              ? [
                  {
                    id: 'demo-second',
                    name: secondPhoto.name,
                    dataUrl: secondPhoto.dataUrl,
                    sourceType: 'image' as const,
                  },
                ]
              : []),
          ],
        }),
      });
      const raw = await res.text();
      let data: GenerateResponse = {};
      try {
        data = raw ? (JSON.parse(raw) as GenerateResponse) : {};
      } catch {
        data = {};
      }
      if (!res.ok) {
        if (res.status === 401) setGuestUsed(true);
        throw new Error(data.error || 'Could not write the post. Try again.');
      }
      const next = resultFromResponse(data, jobText);
      if (!next) throw new Error('The post came back empty. Try again.');
      setResult(next);
      setCaptionDraft(next.caption);
      setEditingCaption(false);
      setGuestUsed(true);
      try {
        window.localStorage.setItem('eluaGuestUsed', '1');
      } catch {}
      logEvent('demo_result', { trade: tradeId || 'other' });
      window.requestAnimationFrame(() => {
        document.getElementById('try-it-result')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not write the post.');
    } finally {
      setLoading(false);
    }
  }

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      window.setTimeout(() => setCopied(''), 2000);
    } catch {
      setCopied('Copy failed');
    }
  }

  async function onAddSecondPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setSecondPhoto({ dataUrl, name: file.name || 'before-photo.jpg' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that photo.');
    }
  }

  return (
    <section
      id="try-it-free"
      className="scroll-mt-6 rounded-3xl border border-[#F2705B]/35 bg-[#071f25]/80 p-4 shadow-xl shadow-black/20 sm:p-6"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
        {heading}
      </p>
      <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
        Upload a job photo. See the post before you sign up.
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#F6F1E7]/75 sm:text-base">
        Pick your trade, add one photo, and Elua writes a ready-to-post caption
        with a formatted preview. First post is free. No account needed.
      </p>

      <div className={`mt-5 grid gap-5 ${result ? '' : 'lg:grid-cols-[0.95fr_1.05fr]'}`}>
        <div className="space-y-4">
          <TradePicker
            tradeId={tradeId}
            tradeOther={tradeOther}
            onChange={(next) => {
              setTradeId(next.tradeId);
              setTradeOther(next.tradeOther);
            }}
          />

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[#8A9A98]">
              Job photo
            </p>
            <label className="flex w-full cursor-pointer items-center justify-center rounded-2xl bg-[#F2705B] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#e4614c]">
              {loadingPhoto ? 'Reading photo…' : photo ? 'Replace photo' : 'Upload a job photo'}
              <input
                type="file"
                accept="image/*"
                onChange={onUpload}
                className="hidden"
              />
            </label>
            <p className="mt-3 text-xs text-[#F6F1E7]/60">
              No photo handy? Try a sample:
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {DEMO_SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSample(sample.id)}
                  disabled={loadingPhoto || loading}
                  className={`rounded-xl border px-3 py-2 text-left text-sm font-semibold transition ${
                    photo?.sampleId === sample.id
                      ? 'border-[#F2705B] bg-[#F2705B]/20 text-white'
                      : 'border-[#F6F1E7]/15 bg-white/5 text-[#F6F1E7] hover:border-[#F2705B]/70'
                  }`}
                >
                  {sample.label}
                </button>
              ))}
            </div>
            {matchingSample && photo?.sampleId !== matchingSample.id ? (
              <button
                type="button"
                onClick={() => onSample(matchingSample.id)}
                className="mt-2 text-xs font-semibold text-[#F2705B] underline underline-offset-2"
              >
                Use the {matchingSample.label.toLowerCase()} sample for this trade
              </button>
            ) : null}
          </div>

          {photo && !result ? (
            <div className="overflow-hidden rounded-2xl border border-[#F6F1E7]/10 bg-black/20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.dataUrl}
                alt="Selected job photo"
                className="max-h-64 w-full object-cover"
              />
            </div>
          ) : null}

          <button
            type="button"
            onClick={generate}
            disabled={!canGenerate}
            className="w-full rounded-2xl bg-[#F2705B] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c] disabled:cursor-not-allowed disabled:bg-[#1A3A42] disabled:text-[#8A9A98]"
          >
            {loading
              ? 'Writing your post…'
              : guestUsed
                ? 'Free post already used'
                : 'Make my free post'}
          </button>
          <p className="text-center text-xs leading-relaxed text-[#F6F1E7]/65">
            {loading
              ? `This can take up to about a minute. ${elapsed}s so far.`
              : helper}
          </p>
          {error ? (
            <p className="rounded-xl border border-red-400/30 bg-red-950/30 px-3 py-2 text-sm text-red-100">
              {error}
            </p>
          ) : null}
        </div>

        <div
          id="try-it-result"
          className={`rounded-2xl border border-[#F6F1E7]/10 bg-white/5 p-4 ${result ? 'lg:p-6' : ''}`}
        >
          {result && photo ? (
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
                Ready-to-post preview
              </p>
              <PostShowcase
                photos={[
                  { id: photo.sampleId || 'demo-upload', dataUrl: photo.dataUrl },
                  ...(secondPhoto ? [{ id: 'demo-second', dataUrl: secondPhoto.dataUrl }] : []),
                ]}
                caption={result.caption}
                facebookCaption={result.facebookCaption}
                hashtags={result.hashtags}
                ctaKeyword={result.cta}
                dmReply={result.dmReply}
                tradeLabel={tradeLabel || 'Local service'}
                businessName={tradeLabel || 'Your business'}
                jobText={result.jobText}
                channelPosts={{
                  google_business: result.googleBusiness,
                  nextdoor: result.nextdoor,
                  tiktok: result.tiktok,
                }}
                copiedItem={copied}
                onCopy={copyText}
                onAddPhoto={onAddSecondPhoto}
                editingCaption={editingCaption}
                captionDraft={captionDraft}
                onCaptionDraft={setCaptionDraft}
                onStartEdit={() => {
                  setCaptionDraft(result.caption);
                  setEditingCaption(true);
                }}
                onSaveCaption={() => {
                  setResult((current) =>
                    current ? { ...current, caption: captionDraft } : current
                  );
                  setEditingCaption(false);
                }}
                onCancelEdit={() => setEditingCaption(false)}
              />
              <DemoSignupCta clerkEnabled={clerkEnabled} />
            </div>
          ) : (
            <div className="flex min-h-[18rem] flex-col justify-center">
              {photo ? (
                <div className="overflow-hidden rounded-2xl border border-[#F6F1E7]/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.dataUrl}
                    alt="Selected job photo preview"
                    className="aspect-[4/5] w-full object-cover sm:aspect-[5/4]"
                  />
                </div>
              ) : null}
              <p className={`text-sm font-semibold text-[#F6F1E7] ${photo ? 'mt-4' : ''}`}>
                {photo
                  ? 'Photo ready. Make the free post to see the caption.'
                  : 'Your post preview will show up here.'}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#F6F1E7]/65">
                You will see the photo, caption, call to action, hashtags, and a
                reply you can paste when someone messages you.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function DemoSignupCta({ clerkEnabled }: { clerkEnabled: boolean }) {
  const buttonClass =
    'mt-3 inline-flex w-full items-center justify-center rounded-2xl bg-[#F2705B] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c]';
  const buyButtonClass =
    'inline-flex w-full items-center justify-center rounded-2xl border border-[#F6F1E7]/20 bg-white/5 px-4 py-3 text-center text-sm font-bold text-[#F6F1E7] transition hover:border-[#F6F1E7]/40 hover:bg-white/10';

  return (
    <div className="rounded-2xl border border-[#F2705B]/40 bg-[#F2705B]/10 p-4">
      <p className="text-sm font-semibold text-white">
        Keep this post. Make more when you want.
      </p>
      <p className="mt-1 text-xs leading-relaxed text-[#F6F1E7]/75">
        Create a free account to save this post and get 5 more, one time. No
        credit card. After that, Pro is {PRICING.pro.priceLabel}/month. Prefer
        done-for-you? The {PRICING.starterPack.priceLabel} Starter Pack is a
        one-time try, and monthly done-for-you starts at{' '}
        {PRICING.doneForYou[0].priceLabel}/month for{' '}
        {PRICING.doneForYou[0].postsPerMonth} posts.
      </p>
      {clerkEnabled ? (
        <SignUpButton mode="modal">
          <button
            type="button"
            onClick={() => logEvent('guest_signup_click', { surface: 'homepage_demo' })}
            className={buttonClass}
          >
            Sign up free to save this post
          </button>
        </SignUpButton>
      ) : (
        <Link
          href="/workspace"
          onClick={() => logEvent('guest_signup_click', { surface: 'homepage_demo' })}
          className={buttonClass}
        >
          Sign up free to save this post
        </Link>
      )}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <a
          href="/api/checkout/start?plan=starter_pack"
          className={buyButtonClass}
        >
          Get the {PRICING.starterPack.priceLabel} Starter Pack
        </a>
        <Link href={PRICING.pro.checkoutPath} className={buyButtonClass}>
          Elua Pro {PRICING.pro.priceLabel}/mo
        </Link>
      </div>
      <p className="mt-3 text-xs text-[#F6F1E7]/65">
        First post free · Pro {PRICING.pro.priceLabel}/mo · {PRICING.starterPack.priceLabel}{' '}
        Starter Pack · Done-for-you from {PRICING.doneForYou[0].priceLabel}/mo for{' '}
        {PRICING.doneForYou[0].postsPerMonth} posts.{' '}
        <Link href="/pricing" className="font-semibold text-[#F2705B] underline underline-offset-2">
          See pricing
        </Link>
      </p>
    </div>
  );
}
