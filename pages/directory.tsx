import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import DirectoryPage from '@/components/DirectoryPage';
import {
  categories,
  providers,
  type Provider,
} from '@/components/DirectoryPage/demo';

import { DEMO_CONTENT_ENABLED } from '@/utils/environment';

type Props = {
  catalog?: Record<string, string[]>;
  data: Provider[];
  unavailable?: boolean;
};
export default function Directory(props: Props) {
  return <DirectoryPage {...props} />;
}

export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
  res,
}) => {
  const translations = await serverSideTranslations(locale ?? 'en', ['common']);
  res.setHeader('Cache-Control', 'private, no-store');
  if (DEMO_CONTENT_ENABLED) {
    const data = providers.map((provider) => ({
      ...provider,
      subcategories: provider.subcategories ?? provider.services.slice(0, 2),
    }));
    const catalog = Object.fromEntries(
      categories.map((category) => [
        category,
        Array.from(
          new Set(
            data
              .filter((provider) => provider.category === category)
              .flatMap((provider) => provider.subcategories),
          ),
        ),
      ]),
    );
    return { props: { ...translations, catalog, data } };
  }
  const hub = process.env.CGP_DIRECTORY_HUB_URL || 'https://cgpcms.vercel.app';
  try {
    const response = await fetch(new URL('/api/cgp-providers/published', hub), {
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error('Directory unavailable');
    const { providers, catalog } = await response.json();
    if (
      !Array.isArray(providers) ||
      !providers.every(
        (p: Provider) =>
          p?.name &&
          categories.includes(p.category) &&
          Array.isArray(p.languages) &&
          Array.isArray(p.services) &&
          /^https:\/\//i.test(p.website || ''),
      )
    )
      throw new Error('Invalid directory');
    return {
      props: { ...translations, catalog: catalog || {}, data: providers },
    };
  } catch {
    return { props: { ...translations, data: [], unavailable: true } };
  }
};
