import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useRouter } from 'next/router';
import { ProviderDetail } from '@/components/DirectoryPage';
import type { Provider } from '@/components/DirectoryPage/demo';
import styles from '@/components/DirectoryPage/index.module.scss';
import market from '@/components/MarketPage/index.module.scss';
import { useSidebarExpanded } from '@/components/Dock/Layout';
import { directoryData } from '@/utils/directory-data';
import { canonical } from '@/utils/seo';

type Props = { provider: Provider | null };

export const getServerSideProps: GetServerSideProps<Props> = async ({ params, locale, req, res }) => {
  res.setHeader('Cache-Control', 'private, no-store');
  const directory = await directoryData(req);
  const provider = directory.data.find(p => p.slug === params?.slug && !p.pending);
  if (!provider && !directory.unavailable) return { notFound: true };
  if (!provider) {
    res.statusCode = 503;
    res.setHeader('Retry-After', '60');
  }
  if (!provider || provider.preview || directory.previewOnly)
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  return {
    props: {
      ...(await serverSideTranslations(locale ?? 'en', ['common'])),
      provider: provider ?? null,
    },
  };
};

export default function ProviderPage({ provider }: Props) {
  const { t } = useTranslation('common');
  const { locale } = useRouter();
  const expanded = useSidebarExpanded();
  const url = provider?.slug && canonical('/directory/' + encodeURIComponent(provider.slug), locale);
  const title = [provider?.name, provider && t(provider.category), t('服务商目录'), 'CityGuidePro']
    .filter(Boolean).join(' · ');
  const description = provider?.intro || provider?.services.map(s => t(s)).join(' · ');
  return (
    <div className={market.shell}>
      <Head>
        <title>{title}</title>
        {url && <link key="canonical" rel="canonical" href={url} />}
        {url && <meta key="og:url" property="og:url" content={url} />}
        <meta key="og:title" property="og:title" content={title} />
        {description && <meta key="description" name="description" content={description.slice(0, 160)} />}
      </Head>
      <main className={market.main + (expanded ? '' : ' ' + market.mainCollapsed)}>
        <div className={styles.profilePage}>
          <Link href="/directory/">← {t('服务商目录')}</Link>
          {provider ? <ProviderDetail p={provider} standalone /> : (
            <h1>{t('暂时无法加载服务商目录')}</h1>
          )}
        </div>
      </main>
    </div>
  );
}
