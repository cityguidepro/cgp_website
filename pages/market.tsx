import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import MarketPage from '@/components/MarketPage';

type Props = {};
export default function Market() {
  return <MarketPage />;
}
export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
}) => ({
  props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
});
