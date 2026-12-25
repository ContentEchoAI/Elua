'use client';

import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { extractArea } from '@/lib/channelPosts';
import {
  formatFacebookCaption,
  formatInstagramCaption,
  hookFromCaption,
  stripStandaloneCtaKeyword,
} from '@/lib/postCopy';
import { applyPostAngle, POST_ANGLES, type PostAngleId } from '@/lib/postAngles';
import {
  canvasToDataUrl,
  downloadVisualPost,
  renderVisualPost,
  VISUAL_STYLES,
  type VisualLayout,
  type VisualOverlay,
  type VisualSize,
  type VisualStyleId,
} from '@/lib/visualPost';

type ChannelPosts = {
  google_business?: string;
  nextdoor?: string;
  tiktok?: string;
};

type PlatformTab = 'instagram' | 'facebook' | 'gbp' | 'nextdoor' | 'tiktok';

const TABS: { id: PlatformTab; label: string }[] = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'gbp', label: 'Google' },
  { id: 'nextdoor', label: 'Nextdoor' },
  { id: 'tiktok', label: 'TikTok / Reel' },
];

export function PostShowcase({
  photos,
  caption,
  facebookCaption,
  hashtags,
  ctaKeyword,
  dmReply,
  tradeLabel,
  businessName,
  jobText,
  channelPosts,
  copiedItem,
  onCopy,
  onAddPhoto,
  editingCaption,
  captionDraft,
  onCaptionDraft,
  onStartEdit,
  onSaveCaption,
  onCancelEdit,
}: {
  photos: { id: string; dataUrl: string }[];
  caption: string;
  facebookCaption?: string;
  hashtags: string[];
  ctaKeyword: string;
  dmReply: string;
  tradeLabel: string;
  businessName: string;
  jobText: string;
  channelPosts?: ChannelPosts | null;
  copiedItem: string;
  onCopy: (text: string, label: string) => void;
  onAddPhoto: (event: ChangeEvent<HTMLInputElement>) => void;
  editingCaption: boolean;
  captionDraft: string;
  onCaptionDraft: (value: string) => void;
  onStartEdit: () => void;
  onSaveCaption: () => void;
  onCancelEdit: () => void;
}) {
  const [tab, setTab] = useState<PlatformTab>('instagram');
  const [style, setStyle] = useState<VisualStyleId>('banner');
  const [size, setSize] = useState<VisualSize>('portrait');
  const [layoutChoice, setLayoutChoice] = useState<VisualLayout | null>(null);
  const [angle, setAngle] = useState<PostAngleId>('craftsmanship');
  const [showOverlayEditor, setShowOverlayEditor] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const guessedArea = extractArea(`${jobText}\n${caption}`);
  const [overlay, setOverlay] = useState<VisualOverlay>({
    photoOnly: false,
    showBusinessName: true,
    showLocation: Boolean(guessedArea),
    showTrade: true,
    showHook: true,
    businessName:
      businessName && businessName.toLowerCase() !== (tradeLabel || '').toLowerCase()
        ? businessName
        : businessName || tradeLabel || 'Your business',
    location: guessedArea,
    tradeLabel: tradeLabel || 'Local service',
    hook: hookFromCaption(caption, 'Finished work, ready to show'),
  });

  const photoKey = photos.map((photo) => `${photo.id}:${photo.dataUrl.length}`).join('|');
  const photoUrls = useMemo(
    () => photos.map((photo) => photo.dataUrl).filter(Boolean),
    // photoKey changes when the uploaded set changes; photos is a new array each parent render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [photoKey]
  );
  const splitReady = photoUrls.length >= 2;
  const layout: VisualLayout = splitReady ? layoutChoice || 'split-stack' : 'single';
  const angled = applyPostAngle(caption, angle, {
    job: jobText,
    tradeLabel,
    keyword: ctaKeyword,
  });
  const activeCaptionBody = angle === 'craftsmanship' ? caption : angled.caption;
  const instagramCaption = formatInstagramCaption(activeCaptionBody, hashtags, ctaKeyword);
  const facebookText = formatFacebookCaption(activeCaptionBody, {
    facebookCaption: angle === 'craftsmanship' ? facebookCaption : angled.facebookCaption,
    tradeLabel,
    keyword: ctaKeyword,
  });
  const gbpText = (channelPosts?.google_business || '').trim();
  const nextdoorText = (channelPosts?.nextdoor || '').trim();
  const tiktokText = (channelPosts?.tiktok || '').trim();

  const request = useMemo(
    () => ({
      photos: photoUrls,
      style,
      layout: splitReady ? layout : 'single',
      size,
      overlay,
    }),
    [photoUrls, style, layout, size, overlay, splitReady]
  );

  useEffect(() => {
    let cancelled = false;
    if (photoUrls.length === 0) {
      return;
    }
    renderVisualPost(request)
      .then((canvas) => {
        if (!cancelled) setPreviewUrl(canvasToDataUrl(canvas));
      })
      .catch(() => {
        if (!cancelled) setPreviewUrl(photoUrls[0] || '');
      });
    return () => {
      cancelled = true;
    };
  }, [request, photoUrls]);

  const downloadGraphic = async () => {
    setDownloading(true);
    setDownloadError('');
    try {
      await downloadVisualPost(
        request,
        splitReady ? 'elua-before-after.png' : 'elua-showcase.png'
      );
    } catch {
      setDownloadError('Could not download the graphic. Try again.');
    } finally {
      setDownloading(false);
    }
  };

  const activeCaption =
    tab === 'facebook'
      ? facebookText
      : tab === 'gbp'
        ? gbpText
        : tab === 'nextdoor'
          ? nextdoorText
          : tab === 'tiktok'
            ? tiktokText
            : instagramCaption;

  const profileName =
    overlay.businessName &&
    overlay.businessName.toLowerCase() !== (tradeLabel || '').toLowerCase()
      ? overlay.businessName
      : tradeLabel || 'Your business';
  const profilePlace = overlay.location || 'Local service';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === item.id
                ? 'bg-[#F2705B] text-white'
                : 'bg-[#0B1518] text-[#C6CFCB] hover:bg-[#16262B]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {POST_ANGLES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setAngle(item.id);
              const next = applyPostAngle(caption, item.id, {
                job: jobText,
                tradeLabel,
                keyword: ctaKeyword,
              });
              setOverlay((current) => ({ ...current, hook: next.hook }));
            }}
            className={`rounded-full px-3 py-2 text-xs font-semibold ${
              angle === item.id ? 'bg-white text-black' : 'bg-[#16262B] text-[#C6CFCB]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {(tab === 'instagram' || tab === 'facebook') && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div className="order-2 lg:order-1">
          <section className="rounded-3xl border border-[#1E3238] bg-[#0B1518] p-3 sm:p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#F8A793]">
              Visual post builder
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#A8B5B2]">
              Download a ready-to-post graphic from your job photo.
            </p>

            <div className="mt-3 overflow-hidden rounded-2xl bg-black">
              {previewUrl && photoUrls.length > 0 ? (
                <img
                  src={previewUrl}
                  alt={splitReady ? 'Before and after showcase card' : 'Branded showcase card'}
                  className="aspect-[4/5] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/5] items-center justify-center text-sm text-[#8A9A98]">
                  Add a job photo to build the graphic.
                </div>
              )}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {VISUAL_STYLES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStyle(item.id)}
                  className={`rounded-2xl px-2 py-2 text-left text-[11px] font-semibold leading-tight sm:text-xs ${
                    style === item.id
                      ? 'bg-[#F2705B] text-white'
                      : 'bg-[#16262B] text-[#EDF1EF]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSize('portrait')}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  size === 'portrait' ? 'bg-white text-black' : 'bg-[#16262B] text-[#C6CFCB]'
                }`}
              >
                1080×1350
              </button>
              <button
                type="button"
                onClick={() => setSize('square')}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  size === 'square' ? 'bg-white text-black' : 'bg-[#16262B] text-[#C6CFCB]'
                }`}
              >
                1080×1080
              </button>
              {splitReady ? (
                <>
                  <button
                    type="button"
                    onClick={() => setLayoutChoice('split-stack')}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      layout === 'split-stack' ? 'bg-white text-black' : 'bg-[#16262B] text-[#C6CFCB]'
                    }`}
                  >
                    Stacked
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayoutChoice('split-side')}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      layout === 'split-side' ? 'bg-white text-black' : 'bg-[#16262B] text-[#C6CFCB]'
                    }`}
                  >
                    Side by side
                  </button>
                </>
              ) : (
                <label className="cursor-pointer rounded-full bg-[#16262B] px-3 py-1.5 text-xs font-semibold text-[#EDF1EF]">
                  Add before photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onAddPhoto}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap gap-3">
                <label className="flex items-center gap-2 text-xs text-[#C6CFCB]">
                  <input
                    type="checkbox"
                    checked={overlay.photoOnly}
                    onChange={(event) =>
                      setOverlay((current) => ({ ...current, photoOnly: event.target.checked }))
                    }
                  />
                  Photo only
                </label>
                <button
                  type="button"
                  onClick={() => setShowOverlayEditor((current) => !current)}
                  className="text-xs font-semibold text-[#F8A793]"
                >
                  {showOverlayEditor ? 'Hide overlay edits' : 'Edit overlay'}
                </button>
              </div>
              {showOverlayEditor && !overlay.photoOnly ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <OverlayField
                    label="Business name"
                    checked={overlay.showBusinessName}
                    value={overlay.businessName}
                    onChecked={(showBusinessName) =>
                      setOverlay((current) => ({ ...current, showBusinessName }))
                    }
                    onValue={(businessName) =>
                      setOverlay((current) => ({ ...current, businessName }))
                    }
                  />
                  <OverlayField
                    label="City / service area"
                    checked={overlay.showLocation}
                    value={overlay.location}
                    onChecked={(showLocation) =>
                      setOverlay((current) => ({ ...current, showLocation }))
                    }
                    onValue={(location) => setOverlay((current) => ({ ...current, location }))}
                  />
                  <OverlayField
                    label="Trade badge"
                    checked={overlay.showTrade}
                    value={overlay.tradeLabel}
                    onChecked={(showTrade) => setOverlay((current) => ({ ...current, showTrade }))}
                    onValue={(trade) => setOverlay((current) => ({ ...current, tradeLabel: trade }))}
                  />
                  <OverlayField
                    label="Hook / CTA line"
                    checked={overlay.showHook}
                    value={overlay.hook}
                    onChecked={(showHook) => setOverlay((current) => ({ ...current, showHook }))}
                    onValue={(hook) => setOverlay((current) => ({ ...current, hook }))}
                  />
                </div>
              ) : null}
            </div>
          </section>
          </div>

          <div className="order-1 lg:order-2">
          <SocialMockup
            platform={tab}
            profileName={profileName}
            profilePlace={profilePlace}
            imageUrl={(photoUrls.length > 0 ? previewUrl : '') || photoUrls[0] || ''}
            caption={
              tab === 'facebook'
                ? facebookText
                : stripStandaloneCtaKeyword(activeCaptionBody, ctaKeyword)
            }
            hashtags={tab === 'instagram' ? hashtags : []}
            editingCaption={editingCaption}
            captionDraft={captionDraft}
            onCaptionDraft={onCaptionDraft}
            onStartEdit={onStartEdit}
            onSaveCaption={onSaveCaption}
            onCancelEdit={onCancelEdit}
          />
          </div>
        </div>
      )}

      {tab !== 'instagram' && tab !== 'facebook' ? (
        <PlatformPreview
          tab={tab}
          profileName={profileName}
          profilePlace={profilePlace}
          imageUrl={(photoUrls.length > 0 ? previewUrl : '') || photoUrls[0] || ''}
          text={activeCaption}
        />
      ) : null}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <ActionButton
          label={copiedItem === 'showcase-caption' ? 'Copied!' : 'Copy Caption'}
          onClick={() => onCopy(activeCaption || instagramCaption, 'showcase-caption')}
        />
        <ActionButton
          label={downloading ? 'Preparing…' : 'Download Graphic'}
          onClick={downloadGraphic}
        />
        <ActionButton
          label={copiedItem === 'showcase-dm' ? 'Copied!' : 'Copy DM Reply'}
          onClick={() => onCopy(dmReply, 'showcase-dm')}
        />
        <ActionButton
          label={copiedItem === 'showcase-gbp' ? 'Copied!' : 'Copy GBP Post'}
          onClick={() => onCopy(gbpText, 'showcase-gbp')}
        />
      </div>
      {downloadError ? <p className="text-xs text-red-200">{downloadError}</p> : null}

      <section className="rounded-2xl border border-white/10 bg-black/20 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#A8B5B2]">
          Reply to send
        </p>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#EDF1EF]">{dmReply}</p>
      </section>
    </div>
  );
}

function OverlayField({
  label,
  checked,
  value,
  onChecked,
  onValue,
}: {
  label: string;
  checked: boolean;
  value: string;
  onChecked: (value: boolean) => void;
  onValue: (value: string) => void;
}) {
  return (
    <label className="block rounded-2xl border border-[#1E3238] bg-[#101D20] p-2">
      <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#A8B5B2]">
        <input type="checkbox" checked={checked} onChange={(event) => onChecked(event.target.checked)} />
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onValue(event.target.value)}
        className="mt-2 w-full rounded-xl border border-[#27404A] bg-[#0B1518] px-2 py-2 text-sm text-white outline-none focus:border-[#F2705B]"
      />
    </label>
  );
}

function ActionButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-2xl bg-[#16262B] px-3 py-3 text-xs font-semibold text-[#EDF1EF] transition hover:bg-[#1E3238] sm:text-sm"
    >
      {label}
    </button>
  );
}

function PlatformPreview({
  tab,
  profileName,
  profilePlace,
  imageUrl,
  text,
}: {
  tab: 'gbp' | 'nextdoor' | 'tiktok';
  profileName: string;
  profilePlace: string;
  imageUrl: string;
  text: string;
}) {
  if (tab === 'tiktok') {
    return (
      <article className="overflow-hidden rounded-3xl bg-black text-white shadow-2xl">
        <div className="relative mx-auto max-w-sm">
          {imageUrl ? (
            <img src={imageUrl} alt="TikTok preview" className="aspect-[9/16] w-full object-cover" />
          ) : (
            <div className="flex aspect-[9/16] items-center justify-center text-sm text-white/60">
              Video preview
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <p className="text-sm font-semibold">{profileName}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{text}</p>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="overflow-hidden rounded-3xl border border-[#E6E1D8] bg-white text-[#1C1C1C] shadow-2xl">
      <header className="border-b border-[#EEEAE3] px-4 py-3">
        <p className="text-sm font-semibold">{profileName}</p>
        <p className="text-xs text-[#6B6B6B]">
          {tab === 'gbp' ? `Google Business Profile · ${profilePlace}` : `Nextdoor · ${profilePlace}`}
        </p>
      </header>
      {imageUrl ? <img src={imageUrl} alt="" className="max-h-72 w-full object-cover" /> : null}
      <p className="whitespace-pre-wrap px-4 py-4 text-sm leading-relaxed">{text || 'Generate again to get this version.'}</p>
    </article>
  );
}

function SocialMockup({
  platform,
  profileName,
  profilePlace,
  imageUrl,
  caption,
  hashtags,
  editingCaption,
  captionDraft,
  onCaptionDraft,
  onStartEdit,
  onSaveCaption,
  onCancelEdit,
}: {
  platform: 'instagram' | 'facebook';
  profileName: string;
  profilePlace: string;
  imageUrl: string;
  caption: string;
  hashtags: string[];
  editingCaption: boolean;
  captionDraft: string;
  onCaptionDraft: (value: string) => void;
  onStartEdit: () => void;
  onSaveCaption: () => void;
  onCancelEdit: () => void;
}) {
  const initial = profileName.trim().charAt(0).toUpperCase() || 'E';
  return (
    <article className="overflow-hidden rounded-3xl border border-[#E6E1D8] bg-white text-[#1C1C1C] shadow-2xl">
      <header className="flex items-center gap-3 px-4 py-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#092B33] text-sm font-bold text-white">
          {initial}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{profileName}</p>
          <p className="truncate text-xs text-[#6B6B6B]">{profilePlace}</p>
        </div>
        <span className="ml-auto text-[11px] font-semibold uppercase tracking-wide text-[#8A8A8A]">
          {platform === 'facebook' ? 'Facebook' : 'Instagram'}
        </span>
      </header>
      <div className="bg-black">
        {imageUrl ? (
          <img src={imageUrl} alt="Post preview" className="aspect-[4/5] w-full object-cover" />
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center text-sm text-[#6B6B6B]">
            Photo preview
          </div>
        )}
      </div>
      <div className="flex items-center gap-4 px-4 py-3 text-lg text-[#1C1C1C]" aria-hidden="true">
        <span>♡</span>
        <span>💬</span>
        <span>↗</span>
      </div>
      <div className="px-4 pb-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold">{profileName}</p>
          {!editingCaption ? (
            <button
              type="button"
              onClick={onStartEdit}
              className="text-xs font-medium text-[#6B6B6B] underline-offset-2 hover:underline"
            >
              Edit
            </button>
          ) : null}
        </div>
        {editingCaption ? (
          <div>
            <textarea
              value={captionDraft}
              onChange={(event) => onCaptionDraft(event.target.value)}
              rows={6}
              className="w-full rounded-xl border border-[#D7DEDA] bg-[#FBF8F1] p-3 text-sm leading-relaxed text-[#1C1C1C] outline-none focus:border-[#F2705B]"
            />
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={onSaveCaption}
                className="rounded-xl bg-[#092B33] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Caption
              </button>
              <button
                type="button"
                onClick={onCancelEdit}
                className="rounded-xl border border-[#D7DEDA] px-4 py-2 text-xs font-semibold text-[#1C1C1C]"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{caption}</p>
            {hashtags.length > 0 ? (
              <p className="mt-2 text-sm leading-relaxed text-[#1D4E89]">{hashtags.join(' ')}</p>
            ) : null}
          </>
        )}
      </div>
    </article>
  );
}
