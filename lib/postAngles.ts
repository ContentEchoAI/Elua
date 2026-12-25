import {
  formatFacebookCaption,
  hookFromCaption,
  naturalCtaSentence,
  polishGeneratedCaption,
  stripStandaloneCtaKeyword,
} from './postCopy.ts';

export type PostAngleId = 'craftsmanship' | 'before-after' | 'estimate';

export const POST_ANGLES: { id: PostAngleId; label: string; hint: string }[] = [
  { id: 'craftsmanship', label: 'Craftsmanship Showcase', hint: 'Lead with the finished detail' },
  { id: 'before-after', label: 'Before & After Story', hint: 'Show the change' },
  { id: 'estimate', label: 'Local Estimate Push', hint: 'Make the next step obvious' },
];

function bodyWithoutCta(caption: string, keyword: string): string {
  return stripStandaloneCtaKeyword(caption, keyword)
    .split(/\n+/)
    .map((part) => part.trim())
    .filter((part) => part && !/\b(?:comment or dm|dm|comment)\b/i.test(part))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function applyPostAngle(
  caption: string,
  angle: PostAngleId,
  options: { job?: string; tradeLabel?: string; keyword?: string; ctaSentence?: string } = {}
): { caption: string; facebookCaption: string; hook: string } {
  const keyword = (options.keyword || 'QUOTE').trim() || 'QUOTE';
  const cta = options.ctaSentence || naturalCtaSentence(keyword);
  const trade = (options.tradeLabel || 'this work').trim();
  const body = bodyWithoutCta(caption, keyword) || hookFromCaption(caption, `This ${trade.toLowerCase()} job is ready to show`);
  const hook = hookFromCaption(body, body);

  let next = `${hook}.\n\n${cta}`;
  if (angle === 'craftsmanship') {
    next = `${hook}.\n\nWe kept the lines clean and left the work ready to show.\n\n${cta}`;
  } else if (angle === 'before-after') {
    const change = /\bbefore\b|\bafter\b/i.test(`${options.job || ''} ${caption}`)
      ? 'Before and after from the same job.'
      : 'Finished work, ready to show from the first look.';
    next = `${hook}.\n\n${change}\n\n${cta}`;
  } else {
    next = `${hook}.\n\nTell us what you want done and we will take it from there.\n\n${cta}`;
  }

  const polished = polishGeneratedCaption(next, {
    job: options.job,
    keyword,
    ctaSentence: cta,
  });
  return {
    caption: polished,
    facebookCaption: formatFacebookCaption(polished, {
      tradeLabel: trade,
      keyword,
      ctaSentence: cta,
    }),
    hook,
  };
}
