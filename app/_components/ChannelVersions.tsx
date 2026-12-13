'use client';

type ChannelPosts = {
  google_business?: string;
  nextdoor?: string;
  tiktok?: string;
};

const VERSIONS: {
  key: keyof ChannelPosts;
  label: string;
  hint: string;
}[] = [
  {
    key: 'google_business',
    label: 'Google Business Profile',
    hint: 'Paste into a Google update. Plain text, no hashtags.',
  },
  {
    key: 'nextdoor',
    label: 'Nextdoor',
    hint: 'Paste as a neighbor post. No hashtags.',
  },
  {
    key: 'tiktok',
    label: 'TikTok',
    hint: 'Caption for a short video or slideshow of this job.',
  },
];

export function ChannelVersions({
  posts,
  copiedItem,
  onCopy,
}: {
  posts?: ChannelPosts | null;
  copiedItem: string;
  onCopy: (text: string, label: string) => void;
}) {
  const ready = VERSIONS.map((version) => ({
    ...version,
    text: (posts?.[version.key] || '').trim(),
  }));
  const hasAny = ready.some((version) => version.text);

  if (!hasAny) {
    return (
      <div className="mt-3 rounded-2xl border border-white/10 bg-black/20 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#A8B5B2]">
          Google Business Profile, Nextdoor, and TikTok
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[#C6CFCB]">
          This result was saved before those versions existed. Generate again
          to get copy you can paste.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-3">
      <p className="text-xs leading-relaxed text-[#8A9A98]">
        Copy and paste. Elua does not publish these.
      </p>
      {ready.map((version) => {
        const copyId = `channel-${version.key}`;
        return (
          <section
            key={version.key}
            aria-label={version.label}
            className="rounded-2xl border border-white/10 bg-black/20 p-4"
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <h3 className="min-w-0 flex-1 text-xs font-semibold uppercase tracking-wide text-[#A8B5B2]">
                {version.label}
              </h3>
              {version.text ? (
                <button
                  type="button"
                  onClick={() => onCopy(version.text, copyId)}
                  aria-label={`Copy ${version.label}`}
                  className="shrink-0 whitespace-nowrap rounded-xl bg-[#16262B] px-4 py-2.5 text-sm font-semibold text-[#EDF1EF] transition hover:bg-[#1E3238]"
                >
                  {copiedItem === copyId ? 'Copied!' : 'Copy'}
                </button>
              ) : null}
            </div>
            {version.text ? (
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#EDF1EF]">
                {version.text}
              </p>
            ) : (
              <p className="text-sm leading-relaxed text-[#C6CFCB]">
                This result does not include a {version.label} version. Generate
                again to get copy you can paste.
              </p>
            )}
            {version.text ? (
              <p className="mt-2 text-[11px] leading-relaxed text-[#8A9A98]">
                {version.hint}
              </p>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
