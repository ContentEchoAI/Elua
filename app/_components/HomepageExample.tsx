import Image from 'next/image';
import { HOMEPAGE_EXAMPLE } from '@/lib/homepageExample';

export function HomepageExample({
  compact = false,
}: {
  compact?: boolean;
}) {
  const example = HOMEPAGE_EXAMPLE;

  return (
    <figure className="overflow-hidden rounded-2xl border border-[#F6F1E7]/10 bg-white/5">
      <figcaption className="border-b border-[#F6F1E7]/10 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
          Example — not a customer result
        </p>
        <p className={`mt-1 text-sm leading-relaxed text-[#F6F1E7]/70 ${compact ? 'hidden sm:block' : ''}`}>
          Sample landscaping photo already used in the workspace, with a post
          written in Elua&apos;s format. Your post comes from your own photo.
        </p>
      </figcaption>

      <div
        className={
          compact
            ? 'grid grid-cols-[7.5rem_1fr] gap-0 sm:grid-cols-[11rem_1fr] lg:grid-cols-[0.9fr_1.1fr]'
            : 'grid gap-0 lg:grid-cols-[0.9fr_1.1fr]'
        }
      >
        <div
          className={
            compact
              ? 'relative min-h-[11rem] bg-[#071f25] lg:min-h-[28rem]'
              : 'relative aspect-[4/5] bg-[#071f25] sm:aspect-[5/4] lg:aspect-auto lg:min-h-[28rem]'
          }
        >
          <Image
            src={example.photoSrc}
            alt={example.photoAlt}
            width={example.photoWidth}
            height={example.photoHeight}
            className="h-full w-full object-cover"
            sizes={
              compact
                ? '(max-width: 1024px) 40vw, 40vw'
                : '(max-width: 1024px) 100vw, 40vw'
            }
            priority={compact}
          />
        </div>

        <div className="space-y-3 px-3 py-3 sm:space-y-4 sm:px-5 sm:py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
              Caption
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#F6F1E7]/90 sm:mt-2">
              {example.caption}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
              Call to action
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#F6F1E7]/90 sm:mt-2">
              {example.cta}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
              Hashtags
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#F6F1E7]/90 sm:mt-2">
              {example.hashtags.join(' ')}
            </p>
          </div>
          {!compact ? (
            <>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
                  DM / comment reply
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#F6F1E7]/90">
                  {example.dmReply}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#F2705B]">
                  Google Business Profile
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#F6F1E7]/80">
                  {example.googleBusiness}
                </p>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </figure>
  );
}
