import { clerkMiddleware } from '@clerk/nextjs/server';

export default clerkMiddleware();

export const config = {
  matcher: [
    '/workspace(.*)',
    // Public endpoints used by Vercel Cron, first-visit attribution, payment-link
    // checkout, and one-click unsubscribe must not depend on Clerk.
    '/api/((?!cron|unsubscribe|attribution/touch|checkout/start|health).*)',
    '/trpc(.*)',
  ],
};