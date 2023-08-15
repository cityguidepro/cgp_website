import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Main from '@/components/Layouts/Main';
import PageContent from '@/components/PageContent';

type Props = {};

export default function Article() {
  const { t } = useTranslation('common');
  return (
    <Main>
      <PageContent>
        <div className="bg-white mt-6 p-6 rounded-md">111</div>
      </PageContent>
    </Main>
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
