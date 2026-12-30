import dynamic from 'next/dynamic';
import Head from 'next/head';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import Card from '@/components/Card';
import Breadcrumbs from '@/components/Dock/Breadcrumbs';
import DockLayout from '@/components/Dock/Layout';
import { ArrowRight } from '@/components/icons';
import { toolGroups, type ToolSlug } from './catalog';
import styles from './index.module.scss';

const ToolWorkspace = dynamic(() => import('./workspace'));

export default function TradeTools({ slug }: { slug?: ToolSlug }) {
  const { t } = useTranslation('tools');
  const name = (tool: ToolSlug, field: string) => t(`items.${tool}.${field}`);
  const title = slug ? name(slug, 'title') : t('title');
  const summary = slug ? name(slug, 'summary') : t('summary');

  return (
    <DockLayout>
      <Head>
        <title>{`${title} | CityGuidePro`}</title>
        <meta name="description" content={summary} />
      </Head>
      {slug && (
        <Breadcrumbs title={title} parent="/tools" root={{ href: '/commerce-news', label: 'Global Trade' }} />
      )}
      <div className={styles.page}>
        <header className={styles.heading}>
          <h1>{title}</h1>
          <p>{summary}</p>
        </header>
        {slug ? (
          <ToolWorkspace key={slug} slug={slug} />
        ) : toolGroups.map((group, index) => (
          <section key={group[0]} className={styles.group}>
            <h2>{t(index === 0 ? 'calculators' : 'resources')}</h2>
            <div className={styles.grid}>
              {group.map((tool) => (
                <Card key={tool} className={styles.tile}>
                  <Link className={styles.link} href={`/tools/${tool}`}>
                    <h3>{name(tool, 'title')}</h3>
                    <ArrowRight size={18} aria-hidden />
                    <p>{name(tool, 'summary')}</p>
                  </Link>
                </Card>
              ))}
            </div>
          </section>
        ))}
      </div>
    </DockLayout>
  );
}
