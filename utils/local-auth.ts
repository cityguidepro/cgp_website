import { setCookie } from 'cookies-next';
import { TOKEN_NAME } from '@/utils/constant';

const LOCAL_ACCOUNT_KEY = 'cgp-mvp-account';
const LOCAL_TOKEN_PREFIX = 'cgp-local-';

type LocalAccount = {
  passwordHash: string;
  user: API.UserInfo;
};

const canUseStorage = () => typeof window !== 'undefined';

export const createLocalAccount = (
  nickname: string,
  passwordHash: string,
): API.UserInfo => {
  const cleanNickname = nickname.trim();
  const now = Math.floor(Date.now() / 1000);
  const user: API.UserInfo = {
    id: Date.now(),
    nickname: cleanNickname,
    country_code: '',
    mobile: '',
    email: '',
    gender: 0,
    domain: cleanNickname.toLowerCase().replace(/[^a-z0-9_-]/g, '-') || 'user',
    avatar: '',
    introduction: '这是一个 City Guide Pro MVP 演示账户。',
    location: 'Vancouver, BC',
    user_status: 1,
    is_pro: 0,
    language: 'cn',
    create_time: now,
    update_time: now,
  };

  if (canUseStorage()) {
    const account: LocalAccount = { passwordHash, user };
    localStorage.setItem(LOCAL_ACCOUNT_KEY, JSON.stringify(account));
  }

  return user;
};

export const getLocalAccount = (): LocalAccount | null => {
  if (!canUseStorage()) return null;
  const value = localStorage.getItem(LOCAL_ACCOUNT_KEY);
  if (!value) return null;
  try {
    return JSON.parse(value) as LocalAccount;
  } catch {
    localStorage.removeItem(LOCAL_ACCOUNT_KEY);
    return null;
  }
};

export const loginLocalAccount = (
  nickname: string,
  passwordHash: string,
): API.UserInfo | null => {
  const account = getLocalAccount();
  if (
    !account ||
    account.user.nickname.toLowerCase() !== nickname.trim().toLowerCase() ||
    account.passwordHash !== passwordHash
  ) {
    return null;
  }
  return account.user;
};

export const saveLocalSession = (user: API.UserInfo) => {
  setCookie(TOKEN_NAME, `${LOCAL_TOKEN_PREFIX}${user.id}`, {
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
  });
};

export const getLocalUser = () => getLocalAccount()?.user ?? null;

const TEST_PASSWORDS: Record<string, string[]> = {
  test: ['Test2026!', 'User2026!'],
  user: ['User2026!', 'Test2026!'],
  vincent: ['Vincent2026!', 'User2026!', 'Test2026!'],
  kathleen: ['Kathleen2026!', 'User2026!', 'Test2026!'],
  alex: ['Alex2026!', 'User2026!', 'Test2026!'],
};

export const loginTestAccount = (nickname: string, password: string) => {
  const key = nickname.trim().toLowerCase();
  if (!TEST_PASSWORDS[key]?.includes(password)) return null;
  const user = createLocalAccount(key, password);
  if (key === 'test' || key === 'user') user.domain = 'vincent';
  if (key === 'kathleen') user.avatar = '/figma/home/avatar.png';
  if (key === 'alex') user.avatar = '/figma/pal/avatar-2.png';
  localStorage.setItem(LOCAL_ACCOUNT_KEY, JSON.stringify({ passwordHash: password, user }));
  return user;
};
