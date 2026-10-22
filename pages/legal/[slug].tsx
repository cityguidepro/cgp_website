import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import LegalPage, { type LegalSlug } from '@/components/LegalPage';

const validSlugs: LegalSlug[] = ['privacy', 'terms', 'cookies', 'content-guidelines', 'real-estate-disclaimer'];

export default function LegalDocument({ slug }: { slug: LegalSlug }) {
  return <LegalPage slug={slug} />;
}

export const getServerSideProps: GetServerSideProps = async ({ locale, params }) => {
  const slug = String(params?.slug || '') as LegalSlug;
  if (!validSlugs.includes(slug)) return { notFound: true };
  return { props: { slug, ...(await serverSideTranslations(locale ?? 'en', ['common'])) } };
};
