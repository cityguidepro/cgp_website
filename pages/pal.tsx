import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import PalPage from '@/components/PalPage';

type Props = {};

export default function Pal() {
  return <PalPage />;
}

export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
}) => ({
  props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
});
