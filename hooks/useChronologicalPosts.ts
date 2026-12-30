import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import { article } from '@api';
import { localizedArticleToDemoPost } from '@/utils/article-post';
import type { DemoPost } from '@/utils/demo-posts';

export function useChronologicalPosts(
  enabled: boolean,
  domain?: string,
  userId?: number,
) {
  const { locale } = useRouter();
  const [posts, setPosts] = useState<DemoPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [version, refresh] = useState(0);
  const [more, setMore] = useState(false);
  const edge = useRef<HTMLDivElement>(null);
  const next = useRef<() => void>(() => {});
  useEffect(() => {
    if (!enabled) return;
    let active = true,
      busy = false,
      before = 0,
      done = false;
    const seen = new Set<string>();
    const limit = domain ? 50 : 24;
    setPosts([]);
    setMore(false);
    async function load() {
      if (!active || busy || done) return;
      busy = true;
      setLoading(true);
      setFailed(false);
      try {
        const response = await article.getArticleList({
          limit,
          ...(domain
            ? { author_domain: domain }
            : { content_kind: 'feed', news_section: 'local', exclude_rss: 1 }),
          ...(before ? { before_id: before } : {}),
        });
        if (!active) return;
        if (response.code !== 0) throw Error();
        const rows = response.data.article_list;
        const batch = rows
          .filter(
            (row) => (domain || !row.rss_source_url) && (userId === undefined || Number(row.user_id) === userId),
          )
          .map((row) => localizedArticleToDemoPost(row, locale))
          .filter((post) => {
            if (seen.has(post.id)) return false;
            seen.add(post.id);
            return true;
          });
        const nextBefore = Number(rows[rows.length - 1]?.id);
        done = rows.length < limit || !nextBefore || nextBefore === before;
        before = nextBefore;
        setPosts((old) => old.concat(batch));
        setMore(!done);
      } catch {
        if (active) setFailed(true);
      } finally {
        busy = false;
        if (active) setLoading(false);
      }
    }
    next.current = () => void load();
    void load();
    return () => {
      active = false;
    };
  }, [enabled, domain, userId, locale, version]);
  useEffect(() => {
    if (!enabled || !more || loading || failed) return;
    if (domain) {
      next.current();
      return;
    }
    if (!edge.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) next.current();
      },
      { rootMargin: '500px' },
    );
    observer.observe(edge.current);
    return () => observer.disconnect();
  }, [enabled, more, loading, failed, domain, posts]);
  return {
    posts,
    loading,
    failed,
    more,
    edge,
    loadMore: () => next.current(),
    retry: () => refresh((n) => n + 1),
  };
}
