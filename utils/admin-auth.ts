import type { NextApiRequest } from 'next';

export const ADMIN_COOKIE = 'cgp-admin-session';
export const adminUsername = () => process.env.ADMIN_USERNAME || '';
export const adminPassword = () => process.env.ADMIN_PASSWORD || '';
export const adminSessionToken = () => process.env.ADMIN_SESSION_TOKEN || '';
export const isAdminRequest = (req: NextApiRequest) =>
  Boolean(adminSessionToken()) &&
  req.cookies[ADMIN_COOKIE] === adminSessionToken();
