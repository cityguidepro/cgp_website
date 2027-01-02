import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import PostDetail, { type InitialPost } from '@/components/PostDetail';
import { article } from '@api';
import { localizedArticleToDemoPost } from '@/utils/article-post';

type Props = { id: string; locale: string; initial: InitialPost | null };

export default function PostPage({ id, locale, initial }: Props) {
  return <PostDetail key={`${locale}:${id}`} initial={initial} />;
}

export const getServerSideProps: GetServerSideProps<Props> = async ({
  params,
  locale = 'cn',
}) => {
  const id = String(params?.id ?? '');
  const articleId = Number(id);
  const [translations, response] = await Promise.all([
    serverSideTranslations(locale, ['common']),
    /^\d+$/.test(id) && Number.isSafeInteger(articleId) && articleId > 0
      ? article.articleDetail({ article_id: articleId }, AbortSignal.timeout(5000))
      : null,
  ]);
  const row = response?.code === 0
    ? response.data.article_info as API.TArticle & InitialPost['neighbors']
    : null;
  const initial = row
    ? {
        // Only serialize the public fields used by the existing detail view.
        post: JSON.parse(JSON.stringify(localizedArticleToDemoPost(row, locale))),
        neighbors: { previous: row.previous ?? null, next: row.next ?? null },
      }
    : null;
  return { props: { ...translations, id, locale, initial } };
};
