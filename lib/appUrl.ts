export function getAppUrl(env: NodeJS.ProcessEnv = process.env): string {
  const fromEnv = env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  if (env.VERCEL_URL) return `https://${env.VERCEL_URL.replace(/\/$/, '')}`;
  return 'https://www.eluaapp.com';
}
