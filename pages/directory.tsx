import { localPreview, combineProviders } from '@/utils/directory-preview';
import {
  directoryHub,
  pendingCards,
  receiptName,
} from '@/utils/provider-receipts';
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
  pendingError?: boolean;
};
export default function Directory(props: Props) {
  return <DirectoryPage {...props} />;
}

export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
  req,
  res,
}) => {
  const translations = await serverSideTranslations(locale ?? 'en', ['common']);
  res.setHeader('Cache-Control', 'private, no-store');
  const hub = directoryHub;
  if (!hub && DEMO_CONTENT_ENABLED) {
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
  const [pendingResult, preview, response] = await Promise.all([
    pendingCards(req.cookies[receiptName]).catch(() => null),
    localPreview(req),
    hub
      ? fetch(new URL('/api/cgp-providers/published', hub), {
          redirect: 'error',
          signal: AbortSignal.timeout(8000),
        }).catch(() => null)
      : null,
  ]);
  const pending = pendingResult ?? [];
  const pendingError = pendingResult === null;
  if (pending.length || preview.length)
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  try {
    if (!response?.ok) throw new Error('Directory unavailable');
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
      props: {
        ...translations,
        catalog: catalog || {},
        pendingError,
        data: combineProviders(pending, providers, preview),
      },
    };
  } catch {
    return {
      props: {
        ...translations,
        data: combineProviders(pending, [], preview),
        pendingError,
        unavailable: true,
      },
    };
  }
};
