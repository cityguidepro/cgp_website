import { combineProviders } from '@/utils/directory-preview';
import {
  pendingCards,
  receiptName,
} from '@/utils/provider-receipts';
import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import DirectoryPage from '@/components/DirectoryPage';
import type { Provider } from '@/components/DirectoryPage/demo';
import { directoryData } from '@/utils/directory-data';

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
  const [pendingResult, directory] = await Promise.all([
    pendingCards(req.cookies[receiptName]).catch(() => null),
    directoryData(req),
  ]);
  const { data, catalog, unavailable } = directory;
  const pending = pendingResult ?? [];
  if (pending.length || directory.previewOnly || data.some(p => p.preview))
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  return {
    props: {
      ...translations,
      catalog,
      unavailable,
      pendingError: pendingResult === null,
      data: combineProviders(pending, data.filter(p => !p.preview), data.filter(p => p.preview)),
    },
  };
};
