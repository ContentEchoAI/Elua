import {
  channelPostsToApi,
  finalizeChannelPosts,
} from './channelPosts.ts';
import { getSingleUploadedPhotoShotOrder } from './mediaPostQuality.ts';
import {
  generateTradePost,
  writeTradePost,
  type ResolvedTrade,
  type TradePost,
  type TradePostDraft,
} from './tradePost.ts';
import {
  buildCritiqueMessages,
  buildTradeWriterMessages,
  buildVisionMessages,
  formatAllowedFacts,
  isWeakPhotoJob,
  repairOnScreenText,
  scrubUnsupportedJobFacts,
  visibleFromBrief,
  voiceIssues,
} from './tradeQuality.ts';
import { formatTradeExamples } from './tradeExamples.ts';

export type PhotoImage = {
  dataUrl: string;
  sourceType?: string;
};

type TokenUse = { prompt: number; completion: number; calls: number };

type PhotoDraft = TradePostDraft & { audioDirection?: string };

const VIDEO_OUTPUTS = new Set([
  'Instagram Reel',
  'TikTok Script',
  'YouTube Shorts',
  'YouTube Shorts Script',
]);

const DEFAULT_AUDIO_DIRECTION =
  'Use light background music or natural sound with simple on-screen text for the hook and CTA. Check the platform trending audio tab before posting. Do not name copyrighted songs.';

export function logGenerateStep(step: string, startedAt: number) {
  console.info(
    JSON.stringify({
      event: 'generate_step',
      step,
      ms: Math.max(0, Date.now() - startedAt),
    })
  );
}

function usesVideoOutput(outputs: string[], images: PhotoImage[]) {
  return (
    images.some((image) => image.sourceType === 'video_frame') ||
    outputs.some((output) => VIDEO_OUTPUTS.has(output))
  );
}

function onScreenLines(onScreen: string, tiktok: string): string[] {
  const fromDraft = onScreen.replace(/\s+/g, ' ').trim();
  if (fromDraft) return [fromDraft];
  const match = tiktok.match(/on-screen text:\s*(.+)/i);
  const fromTiktok = (match?.[1] || '').replace(/\s+/g, ' ').trim();
  return fromTiktok ? [fromTiktok] : [];
}

async function chatJson(params: {
  apiKey: string;
  model: string;
  system: string;
  user: string;
  images?: PhotoImage[];
  temperature: number;
  maxTokens: number;
  usage: TokenUse;
}): Promise<Record<string, unknown> | null> {
  const imageParts = (params.images || [])
    .filter((image) => typeof image.dataUrl === 'string' && image.dataUrl)
    .map((image) => ({
      type: 'image_url',
      image_url: { url: image.dataUrl },
    }));
  const userContent =
    imageParts.length > 0
      ? [{ type: 'text', text: params.user }, ...imageParts]
      : params.user;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + params.apiKey,
    },
    body: JSON.stringify({
      model: params.model,
      messages: [
        { role: 'system', content: params.system },
        { role: 'user', content: userContent },
      ],
      temperature: params.temperature,
      max_completion_tokens: params.maxTokens,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    console.error('Photo post API error:', response.status);
    return null;
  }

  const data = await response.json();
  params.usage.prompt += data.usage?.prompt_tokens || 0;
  params.usage.completion += data.usage?.completion_tokens || 0;
  params.usage.calls += 1;
  const text = data.choices?.[0]?.message?.content;
  if (!text) return null;
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function draftFromJson(parsed: Record<string, unknown> | null): PhotoDraft | null {
  if (!parsed) return null;
  return {
    caption: typeof parsed.caption === 'string' ? parsed.caption : '',
    dmReply: typeof parsed.dm_reply === 'string' ? parsed.dm_reply : '',
    followUp: typeof parsed.follow_up === 'string' ? parsed.follow_up : '',
    googleBusiness:
      typeof parsed.google_business === 'string' ? parsed.google_business : '',
    nextdoor: typeof parsed.nextdoor === 'string' ? parsed.nextdoor : '',
    tiktok: typeof parsed.tiktok === 'string' ? parsed.tiktok : '',
    visible: typeof parsed.visible === 'string' ? parsed.visible : '',
    onScreen:
      typeof parsed.on_screen_text === 'string' ? parsed.on_screen_text : '',
    audioDirection:
      typeof parsed.audio_direction === 'string' ? parsed.audio_direction : '',
    hashtags: Array.isArray(parsed.hashtags)
      ? parsed.hashtags.filter((tag): tag is string => typeof tag === 'string')
      : [],
  };
}

function visionBriefFrom(parsed: Record<string, unknown> | null): string {
  if (!parsed) return '';
  const status = typeof parsed.status === 'string' ? parsed.status : 'unclear';
  const visible = typeof parsed.visible === 'string' ? parsed.visible : '';
  const completed =
    typeof parsed.completed_work === 'string' ? parsed.completed_work : '';
  const avoid = typeof parsed.do_not_claim === 'string' ? parsed.do_not_claim : '';
  const uncertain = typeof parsed.uncertain === 'string' ? parsed.uncertain : '';
  const matches = parsed.matches_note === false ? 'no' : 'yes';
  return [
    'status: ' + status,
    'matches_note: ' + matches,
    'visible: ' + visible,
    'uncertain_guesses_not_facts: ' + uncertain,
    'completed_work: ' + completed,
    'do_not_claim: ' + avoid,
  ].join('\n');
}

function visibleFactsFromBrief(job: string, visionBrief: string): string {
  const visible = visionBrief
    .split('\n')
    .filter((line) => line.startsWith('visible:') || line.startsWith('completed_work:'))
    .join('\n');
  return `${job}\n${visible}`.trim();
}

async function writePhotoTradeDraft(params: {
  apiKey: string;
  model: string;
  trade: ResolvedTrade;
  job: string;
  ownerContext: string;
  images: PhotoImage[];
  visionBrief: string;
  feedback: string[];
  previous?: { caption?: string; dmReply?: string };
  usage: TokenUse;
}): Promise<PhotoDraft | null> {
  const messages = buildTradeWriterMessages({
    tradeLabel: params.trade.label,
    voice: params.trade.voice,
    job: params.job,
    ownerContext: params.ownerContext,
    dmExample: params.trade.dmReply,
    hasPhotos: params.images.length > 0,
    examples: formatTradeExamples(params.trade.id),
    visionBrief: params.visionBrief,
    allowedFacts: formatAllowedFacts(params.job, visibleFromBrief(params.visionBrief)),
    ctaKeyword: params.trade.ctaKeyword,
    feedback: params.feedback,
    previous: params.previous,
  });

  const writerStarted = Date.now();
  const written = await chatJson({
    apiKey: params.apiKey,
    model: params.model,
    system: messages.system,
    user:
      messages.user +
      '\nAlso return "audio_direction" with audio mood, pacing, and on-screen text direction for a Reel, TikTok, or Short. Do not name copyrighted songs. Recommend checking the platform trending audio tab.',
    images: params.images,
    temperature: 0.7,
    maxTokens: 1600,
    usage: params.usage,
  });
  logGenerateStep('trade_writer', writerStarted);

  const first = draftFromJson(written);
  if (!first?.caption) return first;

  const critique = buildCritiqueMessages({
    tradeLabel: params.trade.label,
    job: params.job,
    visionBrief: params.visionBrief,
    allowedFacts: formatAllowedFacts(params.job, visibleFromBrief(params.visionBrief)),
    ctaKeyword: params.trade.ctaKeyword,
    draft: JSON.stringify({
      caption: first.caption,
      dm_reply: first.dmReply,
      follow_up: first.followUp,
      google_business: first.googleBusiness,
      nextdoor: first.nextdoor,
      tiktok: first.tiktok,
      on_screen_text: first.onScreen,
      audio_direction: first.audioDirection,
    }),
  });

  const critiqueStarted = Date.now();
  const revised = await chatJson({
    apiKey: params.apiKey,
    model: params.model,
    system: critique.system,
    user:
      critique.user +
      ' Also keep audio_direction.',
    temperature: 0.4,
    maxTokens: 1600,
    usage: params.usage,
  });
  logGenerateStep('critique', critiqueStarted);

  const next = draftFromJson(revised);
  const chosen = next?.caption
    ? {
        ...next,
        onScreen: next.onScreen || first.onScreen,
        audioDirection: next.audioDirection || first.audioDirection,
        tiktok: next.tiktok || first.tiktok,
      }
    : first;
  if (!chosen?.caption) return chosen;

  const thin = voiceIssues(chosen.caption, params.job);
  if (thin.length === 0) {
    return {
      ...chosen,
      visible: chosen.visible || visibleFactsFromBrief(params.job, params.visionBrief),
    };
  }

  const again = buildCritiqueMessages({
    tradeLabel: params.trade.label,
    job: params.job,
    visionBrief: params.visionBrief,
    allowedFacts: formatAllowedFacts(params.job, visibleFromBrief(params.visionBrief)),
    ctaKeyword: params.trade.ctaKeyword,
    draft: JSON.stringify({
      caption: chosen.caption,
      dm_reply: chosen.dmReply,
      follow_up: chosen.followUp,
      google_business: chosen.googleBusiness,
      nextdoor: chosen.nextdoor,
      tiktok: chosen.tiktok,
      on_screen_text: chosen.onScreen,
      audio_direction: chosen.audioDirection,
    }),
  });

  const retryStarted = Date.now();
  const fixed = await chatJson({
    apiKey: params.apiKey,
    model: params.model,
    system: again.system + ' Fix these: ' + thin.join(' '),
    user: again.user + ' Also keep audio_direction.',
    temperature: 0.4,
    maxTokens: 1600,
    usage: params.usage,
  });
  logGenerateStep('critique_retry', retryStarted);

  const last = draftFromJson(fixed);
  if (!last?.caption) {
    return {
      ...chosen,
      visible: chosen.visible || visibleFactsFromBrief(params.job, params.visionBrief),
    };
  }
  return {
    ...last,
    onScreen: last.onScreen || chosen.onScreen,
    audioDirection: last.audioDirection || chosen.audioDirection,
    tiktok: last.tiktok || chosen.tiktok,
    visible: last.visible || visibleFactsFromBrief(params.job, params.visionBrief),
  };
}

function responseFromTradePost(params: {
  post: TradePost;
  job: string;
  outputs: string[];
  images: PhotoImage[];
  writerModel: string;
  usage: TokenUse;
  draft?: PhotoDraft | null;
}) {
  const platforms =
    params.outputs.length > 0
      ? params.outputs
      : ['Instagram Carousel', 'Facebook Post'];
  const content: Record<string, string> = {};
  for (const platform of platforms) content[platform] = params.post.caption;

  const shotOrder = getSingleUploadedPhotoShotOrder({
    uploadedVisualCount: params.images.length,
    hasUploadedVideoFrames: params.images.some(
      (image) => image.sourceType === 'video_frame'
    ),
    selectedOutputs: platforms,
    originalRequest: params.job,
  });

  const channelPosts = params.post.channelPosts
    ? channelPostsToApi(params.post.channelPosts)
    : channelPostsToApi(
        finalizeChannelPosts(undefined, {
          caption: params.post.caption,
          cta: params.post.cta,
          tradeLabel: params.post.tradeLabel,
          hashtags: params.post.hashtags,
          context: params.job,
        })
      );

  const video = usesVideoOutput(platforms, params.images);
  const factSource = `${params.job}\n${params.draft?.visible || ''}`;
  const overlay = video
    ? onScreenLines(
        scrubUnsupportedJobFacts(params.draft?.onScreen || '', factSource),
        channelPosts.tiktok || params.draft?.tiktok || ''
      )
    : [];
  const visibleLead =
    visibleFromBrief(params.draft?.visible || '') ||
    (params.draft?.visible || '').replace(/^visible:\s*/i, '').split('\n')[0] ||
    '';
  if (video && overlay.length > 0) {
    overlay[0] = repairOnScreenText(overlay[0], visibleLead);
  }
  if (video && overlay.length === 0) {
    const fallback = repairOnScreenText('', visibleLead);
    if (fallback) overlay.push(fallback);
  }
  const audioDirection = video
    ? (params.draft?.audioDirection || '').trim() || DEFAULT_AUDIO_DIRECTION
    : '';

  return {
    mode: 'make_my_post' as const,
    strategy: { core_angle: params.post.tradeLabel },
    best_output: {
      platform: platforms[0],
      reason: 'Written from your trade and job photo.',
      content: params.post.caption,
    },
    content,
    production_plan: {
      format: platforms[0],
      concept: params.post.tradeLabel,
      caption: params.post.caption,
      cta: params.post.cta,
      dm_reply: params.post.dmReply,
      follow_up_message: params.post.followUp || 'Thanks for the reply. What is the main thing you want help with?',
      hashtags: params.post.hashtags,
      shot_order: shotOrder || undefined,
      channel_posts: channelPosts,
      ...(audioDirection ? { audio_direction: audioDirection } : {}),
      ...(overlay.length > 0 ? { on_screen_text: overlay } : {}),
    },
    monetization: { cta_strategy: params.post.cta },
    writer_usage: {
      model: params.writerModel,
      prompt_tokens: params.usage.prompt,
      completion_tokens: params.usage.completion,
      calls: params.usage.calls,
    },
  };
}

export async function generateTradePhotoPost(params: {
  apiKey: string;
  model: string;
  trade: ResolvedTrade;
  job: string;
  ownerContext: string;
  images: PhotoImage[];
  outputs: string[];
}) {
  const totalStarted = Date.now();
  const usage: TokenUse = { prompt: 0, completion: 0, calls: 0 };

  const images = params.images;

  let visionBrief = '';
  if (images.length > 0) {
    const vision = buildVisionMessages(params.job);
    const visionStarted = Date.now();
    const seen = await chatJson({
      apiKey: params.apiKey,
      model: params.model,
      system: vision.system,
      user: vision.user,
      images,
      temperature: 0.2,
      maxTokens: 500,
      usage,
    });
    logGenerateStep('vision', visionStarted);
    visionBrief = visionBriefFrom(seen);
    if (isWeakPhotoJob(params.job)) {
      visionBrief = visionBrief
        .replace(/status:\s*\S+/, 'status: unclear')
        .replace(/matches_note:\s*\S+/, 'matches_note: no');
      visionBrief +=
        '\nThe owner says this photo may not show the work. Do not describe a finished result.';
    }
  }

  let lastDraft: PhotoDraft | null = null;
  const tradePost = await writeTradePost({
    maxAttempts: 2,
    tradeId: params.trade.id,
    tradeOther: params.trade.id === 'other' ? params.trade.label : '',
    businessType: params.trade.label,
    job: params.job,
    writer: async ({ feedback, previous }) => {
      const draft = await writePhotoTradeDraft({
        apiKey: params.apiKey,
        model: params.model,
        trade: params.trade,
        job: params.job,
        ownerContext: params.ownerContext,
        images,
        visionBrief,
        feedback,
        previous,
        usage,
      });
      if (draft) lastDraft = draft;
      return draft;
    },
  });

  const post =
    tradePost ||
    generateTradePost({
      tradeId: params.trade.id,
      tradeOther: params.trade.id === 'other' ? params.trade.label : '',
      businessType: params.trade.label,
      job: params.job,
    });

  logGenerateStep('photo_post_total', totalStarted);
  if (!post) return null;

  return responseFromTradePost({
    post,
    job: params.job,
    outputs: params.outputs,
    images,
    writerModel: params.model,
    usage,
    draft: lastDraft,
  });
}
