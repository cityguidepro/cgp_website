import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import ListingDetail from '@/components/ListingDetail';

export default function MarketDetailPage() {
  return <ListingDetail kind="market" />;
}
export const getServerSideProps: GetServerSideProps = async ({
  locale,
  params,
}) => {
  const id = params?.id;
  if (!DEMO_CONTENT_ENABLED) {
    if (typeof id !== 'string' || !/^\d+$/.test(id)) return { notFound: true };
    return {
      redirect: {
        destination: '/post/' + id + '?from=/market',
        permanent: false,
      },
    };
  }
  return {
    props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
  };
};
