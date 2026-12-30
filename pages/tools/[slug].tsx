import type { GetStaticPaths, GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { toolSlugs, type ToolSlug } from '@/components/TradeTools/catalog';

export { default } from '@/components/TradeTools';

export const getStaticPaths: GetStaticPaths = async ({ locales }) => ({
  paths: (locales ?? ['cn']).flatMap((locale) =>
    toolSlugs.map((slug) => ({ params: { slug }, locale })),
  ),
  fallback: false,
});

export const getStaticProps: GetStaticProps<{ slug: ToolSlug }> = async ({ locale, params }) => {
  const slug = toolSlugs.find((tool) => tool === params?.slug);
  if (!slug) return { notFound: true };
  return {
    props: {
      ...(await serverSideTranslations(locale ?? 'cn', ['common', 'tools', 'tool-controls', 'tool-export'])),
      slug,
    },
  };
};
