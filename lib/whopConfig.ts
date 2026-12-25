export const DEFAULT_WHOP_COMPANY_ID = 'biz_kU5DmCj5ynVrUQ';
export const DEFAULT_WHOP_PRO_PRODUCT_ID = 'prod_6h7kYR5NCC23c';
export const DEFAULT_WHOP_PRO_PLAN_ID = 'plan_8OOBll86EyXrk';

export type WhopProConfig = {
  companyId: string;
  productId: string;
  planId: string;
};

export function getWhopProConfig(
  env: NodeJS.ProcessEnv = process.env
): WhopProConfig {
  return {
    companyId: env.WHOP_COMPANY_ID?.trim() || DEFAULT_WHOP_COMPANY_ID,
    productId: env.WHOP_PRO_PRODUCT_ID?.trim() || DEFAULT_WHOP_PRO_PRODUCT_ID,
    planId: env.WHOP_PRO_PLAN_ID?.trim() || DEFAULT_WHOP_PRO_PLAN_ID,
  };
}

export function normalizeEmail(email: string | null | undefined): string | null {
  const value = email?.trim().toLowerCase() || '';
  if (!value || !value.includes('@')) return null;
  return value;
}
