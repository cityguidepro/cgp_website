import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import RealEstatePage from '@/components/RealEstatePage';

type Props = {};
export default function RealEstate() {
  return <RealEstatePage />;
}
export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
}) => ({
  props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
});
