import { useState, useEffect } from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { userAtom } from '@/utils/store';
import { useAtomValue } from 'jotai';
import Layout from '@/components/Dock/Layout';
import Button from '@/components/Button';
import { Plus } from '@phosphor-icons/react';
import Item from '@/components/Article/Item';
import Loading from '@/components/Loading';
import { article } from '@api';

type Props = {};

export default function Home() {
  const { t } = useTranslation('common');
  const [articles, setArticles] = useState<API.TArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const userInfo = useAtomValue(userAtom);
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
  return (
    <Layout>
      <header className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <h1 className="font-semibold text-lg">{t('草稿箱')}</h1>
        <Button type="button" filled href="edit">
          <Plus />
          {t('新建文章')}
        </Button>
      </header>
      <div className="mb-6">
        {loading && <Loading />}
        {articles.map((item) => (
          <div key={item.id} className="border-t p-4 sm:p-6">
            <Item item={item} userId={userInfo?.domain!} />
          </div>
        ))}
      </div>
    </Layout>
  );
}

// This gets called on every request
export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
}) => ({
  props: {
    ...(await serverSideTranslations(locale ?? 'en', ['common'])),
  },
});
