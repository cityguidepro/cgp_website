import { useEffect, useState } from 'react';
import { redNoteId } from '@/utils/rednote';
import { article } from '@api';
import { localizedArticleToDemoPost } from '@/utils/article-post';
import type { DemoPost } from '@/utils/demo-posts';

import { useRouter } from 'next/router';
import { isLogin } from '@util';

// Share only anonymous requests. Revalidate even when showing a recent list.
const pending = new Map<string, ReturnType<typeof article.getArticleList>>();
const recent = new Map<string, { posts: DemoPost[]; updated: number }>();

function uniqueNews(rows: API.TArticle[]) {
  const urls = new Set<string>();
  const stories = new Map<string, number[]>();
  return rows.filter((row) => {
    if (!row.rss_source_url) return true;
    let url: URL;
    try {
      url = new URL(row.rss_source_url);
    } catch {
      return true;
    }
    url.hash = '';
    for (const name of Array.from(url.searchParams.keys())) {
      if (/^(utm_[a-z_]+|fbclid|gclid)$/i.test(name)) url.searchParams.delete(name);
    }
    const key = url.href;
    if (urls.has(key)) return false;
    urls.add(key);

    const host = url.hostname.replace(/^www[.]/, '');
    if (!['delta-optimist.com', 'richmond-news.com', 'biv.com'].includes(host)) return true;
    const slug = url.pathname.match(/\/([a-z0-9][a-z0-9-]+)-[0-9]{6,}\/?$/i)?.[1]?.toLowerCase();
    const time = Number(row.rss_original_time);
    if (!slug || !time) return true;
    const previous = stories.get(slug) ?? [];
    if (previous.some((stamp) => Math.abs(time - stamp) <= 3 * 86400)) return false;
    stories.set(slug, [...previous, time]);
    return true;
  });
}

export default function usePublishedPosts(
  kind: 'post' | 'demand' | 'pal' | 'feed' | 'news' | 'home' | 'market' | 'property' | 'following',
  limit: number,
  topicId?: number,
  keyword = '',
  section?: 'local' | 'commerce',
) {
  const router = useRouter();
  const key = (section ? section + ":" : "") + `${router.locale}:${kind}:${limit}:${topicId ?? 0}:${keyword}`;
  const [loaded, setLoaded] = useState<{ key: string; posts: DemoPost[] }>(
    { key: '', posts: [] },
  );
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
    const storageKey = 'cgp:public-list:v3:' + key;
    const persist = kind !== 'following' && !keyword && !topicId;
    const cached = guest && kind !== "following" && recent.get(key);
    if (cached && Date.now() - cached.updated < 30000) {
      setLoaded({ key, posts: cached.posts });
    } else if (persist) {
      try {
        if (!guest) sessionStorage.removeItem(storageKey);
        const saved =
          guest && JSON.parse(sessionStorage.getItem(storageKey) || 'null');
        if (saved?.expires > Date.now() && Array.isArray(saved.posts))
          setLoaded({ key, posts: saved.posts });
      } catch {
        /* Storage is optional. */
      }
    }
    setLoading(true);
    setFailed(false);
    async function load() {
      try {
        const request = () =>
          article.getArticleList({
            limit,
            ...(guest && kind === 'home' ? { view: 'home-cards' as const } : {}),
            ...(section ? {news_section:section} : {}),
            content_kind: kind === 'home' || kind === 'news' || kind === 'following' ? 'feed' : kind,
            ...(kind === 'following' ? { following: 1 as const, exclude_rss: 1 as const } : {}),
            ...(kind === 'news' ? { exclude_xhs: 1 as const } : {}),
            ...(kind === 'home' ? { exclude_rss: 1 as const } : {}),
            ...(keyword ? { keyword } : {}),
            ...(topicId ? { cate_id: topicId } : {}),
          });
        if (guest && !pending.has(key))
          pending.set(
            key,
            request().finally(() => pending.delete(key)),
          );
        const response = await (guest ? pending.get(key)! : request());
        if (!current) return;
        if (
          response.code !== 0 ||
          !Array.isArray(response.data?.article_list)
        ) {
          setFailed(true);
          return;
        }
        const rows = response.data.article_list
          .filter((item) => kind !== 'demand' || item.content_kind === 'demand')
          .filter((item) => (kind !== 'home' && kind !== 'following') || !item.rss_source_url)
          // Older API versions return synced publishers under their reserved domain.
          .filter((item) => kind !== 'news' || item.author_type !== 'official' ||
            !redNoteId(item.author_domain));
        const isNews = kind === 'news' || (kind === 'feed' && section === 'commerce');
        const next = (isNews ? uniqueNews(rows) : rows)
          .map((row) => localizedArticleToDemoPost(row, router.locale));
        if (guest && kind !== "following" && !keyword && !isLogin()) {
          recent.set(key, { posts: next, updated: Date.now() });
          if (persist) {
            try {
              sessionStorage.setItem(
                storageKey,
                JSON.stringify({ posts: next, expires: Date.now() + 30000 }),
              );
            } catch {
              /* Storage is optional. */
            }
          }
        }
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
  }, [key, kind, limit, topicId, attempt, keyword, section]);

  return {
    posts: loaded.key === key ? loaded.posts : [],
    loading: loading && loaded.key !== key,
    failed,
    retry: () => setAttempt((n) => n + 1),
  };
}
