import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { category } from '@api';

export default function usePostTopics() {
  const { locale } = useRouter();
  const [topics, setTopics] = useState<API.TCategory[]>([]);
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_API_URL) return;
    let active = true;
    category.getArticleCateories().then((result) => {
      if (active && result.code === 0) {
        setTopics(result.data.category_list.filter((topic) => Boolean(topic.topic_key)));
      }
    }).catch(() => {
      if (active) setTopics([]);
    });
    return () => { active = false; };
  }, []);

  return topics.map((topic) => ({
    id: topic.category_id,
    topic_key: topic.topic_key,
    cate_name: locale === 'en' ? topic.topic_name_en || topic.cate_name : topic.cate_name,
  }));
}
