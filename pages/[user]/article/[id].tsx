import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Main from '@/components/Layouts/Main';
import PageContent from '@/components/PageContent';
import Tool from '@/components/Article/Tool';
import { article } from '@api';

type Props = {
  detail: API.TArticle;
};

const Article: React.FC<Props> = ({ detail }) => {
  const { t } = useTranslation('common');
  return (
    <Main>
      <PageContent>
        <div className="bg-white mt-6 p-6 rounded-md">
          <h1 className="font-semibold text-2xl mb-6">
            {detail.article_title}
          </h1>
          <div
            className="rtf_note"
            dangerouslySetInnerHTML={{ __html: detail.article_content || '' }}
          />
          <Tool item={detail} />
        </div>
      </PageContent>
    </Main>
  );
};

// This gets called on every request
export const getServerSideProps: GetServerSideProps = async ({
  locale,
  query,
}) => {
  const props = await serverSideTranslations(locale ?? 'en', ['common']);
  const { id } = query;
  if (!id) {
    return { props: { props } };
  }
  const data = await article.getUserArticleDetail({
    article_id: Number(id as string),
  });
  console.log('data, ', data);
  if (data.code === 0) {
    return {
      props: {
        props,
        detail: data.data.article_info,
      },
    };
  }
  return { props: { props } };
};

export default Article;
