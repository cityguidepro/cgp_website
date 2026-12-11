import { authHeaders } from '@/utils/request';
import { TOKEN_NAME } from '@/utils/constant';
import type { GetServerSideProps } from 'next';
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
        <article className="mt-4 overflow-hidden rounded-md bg-white p-4 sm:mt-6 sm:p-6">
          <h1 className="mb-4 break-words text-xl font-semibold sm:mb-6 sm:text-2xl">
            {detail.article_title}
          </h1>
          <div
            className="rtf_note max-w-full overflow-x-auto break-words"
            dangerouslySetInnerHTML={{ __html: detail.article_content || '' }}
          />
          <Tool item={detail} />
        </article>
      </PageContent>
    </Main>
  );
};

export const getServerSideProps: GetServerSideProps = async ({
  locale,
  query,
  req,
}) => {
  const id = Number(query.id);
  if (!Number.isSafeInteger(id) || id <= 0) return { notFound: true };
  const result = await article.getUserArticleDetail(
    { article_id: id },
    authHeaders(req.cookies[TOKEN_NAME]),
  );
  if (result.code !== 0 || !result.data?.article_info)
    return { notFound: true };
  return {
    props: {
      ...(await serverSideTranslations(locale ?? 'en', ['common'])),
      detail: result.data.article_info,
    },
  };
};

export default Article;
