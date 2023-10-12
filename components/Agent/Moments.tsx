import React, { useState, useEffect } from 'react';
import { useTranslation } from 'next-i18next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { timeDiff } from '@util';
import { userAtom } from '@/utils/store';
import { useAtomValue } from 'jotai';
import { article, category } from '@api';
import Tool from '@/components/Article/Tool';
import Item from '@/components/Article/Item';
import Loading from '@/components/Loading';

type Props = {};

const Moments: React.FC<Props> = () => {
  const [articles, setArticles] = useState<API.TArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const userInfo = useAtomValue(userAtom);
  const router = useRouter();
  const { t } = useTranslation('common');
  const handleDeleteArticle = async (id: number) => {
    let yes = window.confirm('确认删除?');
    if (yes) {
      let { code } = await article.delArticle({
        article_id: id,
      });
      if (code === 0) {
        getArticleList();
        alert(t('删除成功'));
      }
    }
  };
  const handleEditArticle = (id: number) => {
    router.push({
      pathname: '/dock/publications/edit',
      query: {
        id,
      },
    });
  };
  const getArticleList = () => {
    setLoading(true);
    article.getUserArticleList().then((res) => {
      if (res.code === 0) {
        setArticles(res.data.article_list);
        setLoading(false);
      }
      console.log('res: ', res);
    });
  };
  useEffect(() => {
    getArticleList();
  }, []);
  if (!userInfo) {
    return null;
  }
  if (loading) {
    return <Loading />;
  }
  return (
    <div className="rounded-md bg-white mt-6 min-h-[300px]">
      {articles.map((item) => (
        <div key={item.id} className="px-6 py-4 border-b border-gray-200 group">
          <div className="flex gap-2 items-center mb-4">
            <img
              className="w-6 h-6 rounded-full"
              src={userInfo.avatar}
              alt="Rounded avatar"
            />
            <div className="text-gray-800 font-bold">{userInfo.nickname}</div>
            <time className="text-gray-600" dateTime="20:00">
              {timeDiff(new Date(), new Date(item.create_time * 1000))}
            </time>
          </div>
          <Item userId={router.query.user as string} item={item} />
          <span className="bg-green-100 text-green-800 text-xs mr-2 px-3 py-1.5 rounded-full dark:bg-green-900 dark:text-green-300 inline-flex gap-1 font-normal mt-3">
            <svg
              className="inline-block align-middle"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2.72705 6H13.9998"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M11 2.5L9 13.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M7 2.5L5 13.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 10H13.2727"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            标签
          </span>
          <Tool
            item={item}
            onDelete={handleDeleteArticle}
            onEdit={handleEditArticle}
          />
        </div>
      ))}
    </div>
  );
};

export default Moments;
