import React, { useState, useEffect } from 'react';
import { useTranslation } from 'next-i18next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { timeDiff } from '@util';
import { userAtom } from '@/utils/store';
import { useAtomValue } from 'jotai';
import { article } from '@api';
import ThumbsUp from '@phosphor-icons/react/dist/icons/ThumbsUp';
import Chat from '@phosphor-icons/react/dist/icons/Chat';
import BookmarkSimple from '@phosphor-icons/react/dist/icons/BookmarkSimple';

type Props = {};

const Loading = () => {
  return (
    <div role="status" className="flex justify-center items-center h-80">
      <svg
        aria-hidden="true"
        className="w-8 h-8 mr-2 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600"
        viewBox="0 0 100 101"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
          fill="currentColor"
        />
        <path
          d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
          fill="currentFill"
        />
      </svg>
      <span className="sr-only">Loading...</span>
    </div>
  );
};

const Moments: React.FC<Props> = () => {
  const [articles, setArticles] = useState<API.TArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const userInfo = useAtomValue(userAtom);
  const router = useRouter();
  const { t } = useTranslation('common');
  const handleDeleteArticle = async (id: number) => {
    let yes = window.confirm('确认删除?');
    alert('功能开发中');
    /*
    if (yes) {
      let { result, error } = await API.delArticle({
        data: {
          article_id: id,
        },
      });
      if (result) {
        fetchData();
        Message.success(T`删除成功`);
      }
    }
    */
  };
  const handleEditArticle = (id: number) => {};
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
          <Link
            className="flex gap-6"
            href={`/${router.query.user}/article/${item.id}`}
          >
            {item.cover_pic_url && (
              <img
                className="object-cover rounded-lg w-32 h-24"
                src={item.cover_pic_url}
                alt="cover pic"
              />
            )}
            <div>
              <h2 className="text-lg font-semibold mb-1">
                {item.article_title}
              </h2>
              <p className="">{item.article_desc}</p>
            </div>
          </Link>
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
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M11 2.5L9 13.5"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M7 2.5L5 13.5"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M2 10H13.2727"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            标签
          </span>
          <div className="flex gap-2 font-bold mt-4 items-center">
            <button className="flex items-center gap-1 text-blue-600 bg-blue-100 py-1 px-3 rounded leading-none">
              <ThumbsUp weight="bold" />
              点赞
            </button>
            <button
              // reset
              className="flex items-center gap-1 text-gray-600 py-1 px-3 leading-none"
            >
              <Chat weight="bold" />
              评论
            </button>
            <button
              // reset
              className="flex items-center gap-1 text-gray-600 py-1 px-3 leading-none"
            >
              <BookmarkSimple weight="bold" />
              收藏
            </button>
            <button
              onClick={() => handleDeleteArticle(item.id)}
              type="button"
              className="group-hover:block hidden text-red-700 hover:text-white border border-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-sm px-3 text-center dark:border-red-500 dark:text-red-500 dark:hover:text-white dark:hover:bg-red-600 dark:focus:ring-red-900"
            >
              删除
            </button>
            <button
              onClick={() => handleEditArticle(item.id)}
              type="button"
              className="group-hover:block hidden text-red-700 hover:text-white border border-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-sm px-3 text-center dark:border-red-500 dark:text-red-500 dark:hover:text-white dark:hover:bg-red-600 dark:focus:ring-red-900"
            >
              编辑
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Moments;
