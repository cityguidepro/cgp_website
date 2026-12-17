import { useEffect, useState } from 'react';
import { article } from '@api';
import { articleToDemoPost } from '@/utils/article-post';
import type { DemoPost } from '@/utils/demo-posts';

import { useRouter } from 'next/router';
import { isLogin } from '@util';

// Reuse public lists only on client navigations. Always revalidate on mount.
const recent = new Map<string, { posts: DemoPost[]; updated: number }>();

export default function usePublishedPosts(kind: 'post' | 'pal' | 'feed', limit: number, topicId?: number) {
  const router = useRouter();
  const key = `${router.locale}:${kind}:${limit}:${topicId ?? 0}`;
  const [loaded, setLoaded] = useState<{ key: string; posts: DemoPost[] }>(() => {
    if (typeof window === 'undefined' || !router.isReady || isLogin())
      return { key, posts: [] };
    const cached = recent.get(key);
    return { key, posts: cached && Date.now() - cached.updated < 30000 ? cached.posts : [] };
  });
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    const guest = !isLogin();
    if (!guest) recent.clear();
    if (!process.env.NEXT_PUBLIC_API_URL) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setFailed(false);
    async function load() {
      try {
        const response = await article.getArticleList({
          limit,
          content_kind: kind,
          ...(topicId ? { cate_id: topicId } : {}),
        });
        if (!current) return;
        if (
          response.code !== 0 ||
          !Array.isArray(response.data?.article_list)
        ) {
          setFailed(true);
          return;
        }
        const next = response.data.article_list.map(articleToDemoPost);
        if (guest && !isLogin())
          recent.set(key, { posts: next, updated: Date.now() });
        setLoaded({ key, posts: next });
      } catch {
        if (current) setFailed(true);
      } finally {
        if (current) setLoading(false);
      }
    }
    void load();
    return () => {
      current = false;
    };
  }, [key, kind, limit, topicId, attempt]);

  return { posts: loaded.key === key ? loaded.posts : [], loading, failed, retry: () => setAttempt((n) => n + 1) };
}
