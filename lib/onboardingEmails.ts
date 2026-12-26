import { PRICING } from './pricing.ts';

export const ELUA_MAILING_ADDRESS =
  'Elua · 22365 El Toro Rd, Unit 2145, Lake Forest, CA 92630';

export const WHOP_ELUA_URL = 'https://whop.com/elua';

export type OnboardingEmailKind = 'day0' | 'day2' | 'day5';

export type OnboardingEmail = {
  kind: OnboardingEmailKind;
  subject: string;
  html: string;
  text: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapHtml(body: string, unsubscribeUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:#092B33;color:#F6F1E7;font-family:Georgia,serif;">
    <div style="max-width:560px;margin:0 auto;padding:32px 20px;">
      <p style="margin:0 0 16px;font-size:20px;font-weight:700;">elua</p>
      ${body}
      <p style="margin:32px 0 8px;font-size:12px;line-height:1.5;color:#F6F1E7;opacity:0.7;">
        ${escapeHtml(ELUA_MAILING_ADDRESS)}
      </p>
      <p style="margin:0;font-size:12px;line-height:1.5;color:#F6F1E7;opacity:0.7;">
        You are receiving this because you created a free Elua account.
        <a href="${escapeHtml(unsubscribeUrl)}" style="color:#F2705B;">Unsubscribe</a>
      </p>
    </div>
  </body>
</html>`;
}

function wrapText(body: string, unsubscribeUrl: string): string {
  return `${body}

${ELUA_MAILING_ADDRESS}
Unsubscribe: ${unsubscribeUrl}
`;
}

export function buildOnboardingEmail(
  kind: OnboardingEmailKind,
  input: { appUrl: string; unsubscribeUrl: string }
): OnboardingEmail {
  const dashboard = `${input.appUrl}/workspace`;
  const pricing = `${input.appUrl}/pricing`;
  const starter = PRICING.starterPack;
  const pro = PRICING.pro;
  const dfy = PRICING.doneForYou[0];

  if (kind === 'day0') {
    const text = `Welcome to Elua.

Your free account is ready. Open the workspace, upload a job photo, and download two things from that first post:

1. A branded job photo card
2. A Before/After split card

Nothing posts unless you approve it.

Open your dashboard: ${dashboard}`;
    const html = wrapHtml(
      `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Welcome to Elua.</p>
      <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Your free account is ready. Open the workspace, upload a job photo, and download two things from that first post:</p>
      <ol style="margin:0 0 16px;padding-left:20px;font-size:16px;line-height:1.6;">
        <li>A branded job photo card</li>
        <li>A Before/After split card</li>
      </ol>
      <p style="margin:0 0 24px;font-size:16px;line-height:1.6;">Nothing posts unless you approve it.</p>
      <p style="margin:0;"><a href="${escapeHtml(dashboard)}" style="display:inline-block;background:#F2705B;color:#ffffff;text-decoration:none;padding:12px 18px;border-radius:999px;font-family:Arial,sans-serif;font-size:14px;font-weight:700;">Open your dashboard</a></p>`,
      input.unsubscribeUrl
    );
    return {
      kind,
      subject: 'Make your first branded job photo card',
      html,
      text: wrapText(text, input.unsubscribeUrl),
    };
  }

  if (kind === 'day2') {
    const text = `Job photos often sit unused on a phone while other local businesses show finished work online.

Elua turns a job photo into a ready-to-post card, caption, and call to action. You review everything. Nothing posts without your OK.

If you want more than the free posts, these are the current options:

- Elua Pro: ${pro.priceLabel}/month for unlimited posts
- Starter Pack: ${starter.priceLabel} one time, about 12 ready-to-post posts
- Done-for-you: from ${dfy.priceLabel}/month for ${dfy.postsPerMonth} posts a month, handled by email with no calls needed

See pricing: ${pricing}
Open your dashboard: ${dashboard}`;
    const html = wrapHtml(
      `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Job photos often sit unused on a phone while other local businesses show finished work online.</p>
      <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Elua turns a job photo into a ready-to-post card, caption, and call to action. You review everything. Nothing posts without your OK.</p>
      <p style="margin:0 0 8px;font-size:16px;line-height:1.6;">If you want more than the free posts, these are the current options:</p>
      <ul style="margin:0 0 16px;padding-left:20px;font-size:16px;line-height:1.6;">
        <li>Elua Pro: ${escapeHtml(pro.priceLabel)}/month for unlimited posts</li>
        <li>Starter Pack: ${escapeHtml(starter.priceLabel)} one time, about 12 ready-to-post posts</li>
        <li>Done-for-you: from ${escapeHtml(dfy.priceLabel)}/month for ${dfy.postsPerMonth} posts a month, handled by email with no calls needed</li>
      </ul>
      <p style="margin:0 0 12px;"><a href="${escapeHtml(pricing)}" style="color:#F2705B;">See pricing</a></p>
      <p style="margin:0;"><a href="${escapeHtml(dashboard)}" style="color:#F2705B;">Open your dashboard</a></p>`,
      input.unsubscribeUrl
    );
    return {
      kind,
      subject: 'Those job photos can still bring in work',
      html,
      text: wrapText(text, input.unsubscribeUrl),
    };
  }

  const text = `A quick check-in from Elua.

The workspace can turn a job photo into a branded post card and a Before/After split, then show a realistic Instagram or Facebook mockup so you can see how it would look before you download or post.

If you want unlimited posts, Elua Pro is ${pro.priceLabel}/month.

Upgrade on Elua: ${dashboard}?upgrade=pro
Or upgrade on Whop: ${WHOP_ELUA_URL}

You can keep using the free posts if you are not ready.`;
  const html = wrapHtml(
    `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">A quick check-in from Elua.</p>
    <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">The workspace can turn a job photo into a branded post card and a Before/After split, then show a realistic Instagram or Facebook mockup so you can see how it would look before you download or post.</p>
    <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">If you want unlimited posts, Elua Pro is ${escapeHtml(pro.priceLabel)}/month.</p>
    <p style="margin:0 0 12px;"><a href="${escapeHtml(`${dashboard}?upgrade=pro`)}" style="display:inline-block;background:#F2705B;color:#ffffff;text-decoration:none;padding:12px 18px;border-radius:999px;font-family:Arial,sans-serif;font-size:14px;font-weight:700;">Upgrade on Elua</a></p>
    <p style="margin:0 0 16px;"><a href="${WHOP_ELUA_URL}" style="color:#F2705B;">Upgrade on Whop</a></p>
    <p style="margin:0;font-size:16px;line-height:1.6;">You can keep using the free posts if you are not ready.</p>`,
    input.unsubscribeUrl
  );
  return {
    kind,
    subject: 'See your job photo as a post card',
    html,
    text: wrapText(text, input.unsubscribeUrl),
  };
}

export function dueOnboardingEmail(input: {
  enrolledAt: Date;
  now?: Date;
  day0SentAt: string | null;
  day2SentAt: string | null;
  day5SentAt: string | null;
}): OnboardingEmailKind | null {
  const now = input.now ?? new Date();
  if (!input.day0SentAt) return 'day0';
  const ageMs = now.getTime() - input.enrolledAt.getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  if (!input.day2SentAt && ageMs >= 2 * dayMs) return 'day2';
  if (!input.day5SentAt && ageMs >= 5 * dayMs) return 'day5';
  return null;
}
