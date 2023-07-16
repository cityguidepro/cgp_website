import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Layout from '@/components/Dock/Layout';
import Button from '@/components/Button';
import Placeholder from '@/components/Placeholder';
import Plus from '@phosphor-icons/react/dist/icons/Plus';

type Props = {};

export default function Home() {
  const { t } = useTranslation('common');
  return (
    <Layout>
      <header className="p-6 flex justify-between">
        <h1 className="font-semibold text-lg">{t('草稿箱')}</h1>
        <Button type="button" filled href="/article">
          <Plus />
          {t('新建文章')}
        </Button>
      </header>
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
