import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import DirectoryPage from '@/components/DirectoryPage';

type Props = {};
export default function Directory() {
  return <DirectoryPage />;
}
export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
}) => ({
  props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
});
