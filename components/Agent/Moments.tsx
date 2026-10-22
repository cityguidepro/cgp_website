import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { DemoPost, demoPosts } from '@/utils/demo-posts';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import { getLocalPosts } from '@/utils/local-posts';
import ContentTag from '@/components/ContentTag';
import { article } from '@api';
import { articleToDemoPost } from '@/utils/article-post';
import EmptyState from '@/components/EmptyState';
import { NotePencil } from '@phosphor-icons/react';

export default function Moments() {
  const router = useRouter();
  const [posts, setPosts] = useState<DemoPost[]>([]);

  useEffect(() => {
    if (!router.isReady) return;
    const domain = String(router.query.user || '').toLowerCase();
    const localPosts = getLocalPosts().filter(
      (post) => post.authorDomain?.toLowerCase() === domain,
    );
    article.getArticleList({ limit: 50, author_domain: domain })
      .then((response) => {
        const serverPosts = response.code === 0 ? response.data.article_list.map(articleToDemoPost) : [];
        const nextPosts = serverPosts.length ? serverPosts : DEMO_CONTENT_ENABLED && localPosts.length ? localPosts : DEMO_CONTENT_ENABLED && domain === 'kathleen' ? demoPosts.slice(0, 3) : [];
        setPosts([...nextPosts].sort((a, b) => (b.createTime || 0) - (a.createTime || 0)));
      })
      .catch(() => setPosts(localPosts));
  }, [router.isReady, router.query.user]);

  return (
    <div className="mt-6 min-h-[300px] border-l-2 border-gray-200 ml-3">
      {posts.length === 0 && <div className="px-6 py-6"><EmptyState compact icon={<NotePencil size={28}/>} title="暂无公开动态" description="该用户尚未发布公开内容。" /></div>}
      {posts.map((post) => (
        <Link
          href={{ pathname: `/post/${post.id}`, query: { from: `/${String(router.query.user || '')}` } }}
          key={post.id}
          className="relative block px-6 py-5 border-b border-gray-200 hover:bg-gray-100"
        >
          <span className="absolute w-3 h-3 rounded-full bg-gray-500 -left-[7px] top-7 ring-4 ring-white" />
          {post.createTime && <time className="text-xs text-gray-500">{new Date(post.createTime * 1000).toLocaleDateString()}</time>}
          <h3 className="text-lg font-semibold text-gray-800">{post.title}</h3>
          <p className="mt-2 text-gray-600 leading-6">{post.description}</p>
          <ContentTag className="mt-3">{post.tag}</ContentTag>
        </Link>
      ))}
    </div>
  );
}
