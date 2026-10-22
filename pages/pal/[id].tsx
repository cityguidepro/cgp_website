import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import ListingDetail from '@/components/ListingDetail';

export default function PalDetailPage() {
  return <ListingDetail kind="pal" />;
}
export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
});
