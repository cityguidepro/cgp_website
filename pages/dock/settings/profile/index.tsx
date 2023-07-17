import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Layout from '@/components/Dock/Settings';
import Placeholder from '@/components/Placeholder';

type Props = {};

export default function Profile() {
  const { t } = useTranslation('common');
  return (
    <Layout>
      <div className="m-[5vw]">
        <Placeholder />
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
