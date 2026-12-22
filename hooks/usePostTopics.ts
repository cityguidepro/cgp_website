import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { category } from '@api';

let pending: ReturnType<typeof category.getArticleCateories> | undefined;
const cacheKey = 'cgp:topics:v2';

export default function usePostTopics(section: 'local' | 'commerce' = 'local') {
  const { locale } = useRouter();
  const [topics, setTopics] = useState<API.TCategory[]>([]);
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_API_URL) return;
    let active = true;
    try {
      const saved = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
      if (saved?.expires > Date.now() && Array.isArray(saved.list))
        setTopics(saved.list);
    } catch {
      /* Storage is optional. */
    }
    pending ??= category.getArticleCateories().finally(() => {
      pending = undefined;
    });
    pending
      .then((result) => {
        if (!active || result.code !== 0) return;
        const list = result.data.category_list.filter((topic) =>
          Boolean(topic.topic_key),
        );
        setTopics(list);
        try {
          sessionStorage.setItem(
            cacheKey,
            JSON.stringify({ list, expires: Date.now() + 300000 }),
          );
        } catch {
          /* Storage is optional. */
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return topics.filter(topic => topic.topic_key?.startsWith('commerce-') === (section === 'commerce')).map((topic) => ({
    id: topic.category_id,
    topic_key: topic.topic_key,
    cate_name:
      locale === 'en'
        ? topic.topic_name_en || topic.cate_name
        : topic.cate_name,
  }));
}
