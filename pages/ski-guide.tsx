import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import SkiGuidePage from '@/components/SkiGuidePage';

type Props = {};
export default function SkiGuide() {
  return <SkiGuidePage />;
}
export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
}) => ({
  props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
});
