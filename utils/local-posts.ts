import { DemoPost } from '@/utils/demo-posts';

const LOCAL_POSTS_KEY = 'cgp-mvp-posts';

const canUseStorage = () => typeof window !== 'undefined';

export const getLocalPosts = (): DemoPost[] => {
  if (!canUseStorage()) return [];
  try {
    const value = localStorage.getItem(LOCAL_POSTS_KEY);
    return value ? (JSON.parse(value) as DemoPost[]) : [];
  } catch {
    return [];
  }
};

export const addLocalPost = (post: DemoPost) => {
  if (!canUseStorage()) return;
  localStorage.setItem(
    LOCAL_POSTS_KEY,
    JSON.stringify([post, ...getLocalPosts()]),
  );
};
