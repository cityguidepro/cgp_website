import type { GetStaticProps } from 'next';
import Head from 'next/head';
import { useState } from 'react';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import DockLayout from '@/components/Dock/Layout';
import Card from '@/components/Card';
import { CgpButtonLink } from '@/shared/cgp/controls';
import { Switch } from '@/shared/cgp/Switch';
import { FileText } from '@/components/icons';
import { PillTabs, PillTab } from '@/components/PillTabs';
import EmptyState from '@/components/EmptyState';
import { PageHeader } from '@/shared/cgp/PageHeader';
import styles from '@/styles/learning.module.scss';

const categories = ['all', 'language', 'math', 'english', 'printables'] as const;
type Category = (typeof categories)[number];
const resources = [
  {
    id: 'quatrains',
    category: 'language',
    printable: true,
    title: 'poemsTitle',
    summary: 'poemsSummary',
    cover: 'poemsCover',
    href: '/小学必背24首五言绝句-A4打印版.pdf',
  },
] satisfies { id: string; category: Exclude<Category, 'all' | 'printables'>; printable: boolean; title: string; summary: string; cover: string; href: string }[];

function ResourceCard({ resource, detail = false }: {
  resource: (typeof resources)[number];
  detail?: boolean;
}) {
  const { t } = useTranslation('learning');
  return (
    <Card variant="media" className={detail ? styles.detail : undefined}>
      {!detail && (
        <div className={styles.preview} aria-hidden="true">
          <span>PDF</span>
          <strong>{t(resource.cover)}</strong>
        </div>
      )}
      <div className={styles.cardBody}>
        <div className={styles.meta}><span>{t(resource.category)}</span><span>PDF</span></div>
        <h3>{t(resource.title)}</h3>
        <p>{t(resource.summary)}</p>
        <div className={styles.cardFooter}>
          <span>{t('free')}</span>
          <CgpButtonLink href={resource.href} download size="sm">{t('download')}</CgpButtonLink>
        </div>
      </div>
    </Card>
  );
}

export default function LearningHome() {
  const { t } = useTranslation('learning');
  const [category, setCategory] = useState<Category>('all');
  const [view, setView] = useState<'cards' | 'list'>('cards');
  const [selectedId, setSelectedId] = useState<string>();
  const visible = resources.filter((resource) =>
    category === 'all' || category === resource.category ||
    (category === 'printables' && resource.printable),
  );
  const current = visible.find((resource) => resource.id === selectedId) ?? visible[0];
  return (
    <DockLayout>
      <Head>
        <title>{t('title')} | CityGuidePro</title>
        <meta name="description" content={t('summary')} />
      </Head>
      <div className={styles.page}>
        <PageHeader title={t('title')} description={t('summary')} />
        <PillTabs label={t('categoryLabel')}>
          {categories.map((item) => (
            <PillTab key={item} active={category === item} onClick={() => setCategory(item)}>
              {t(item)}
            </PillTab>
          ))}
        </PillTabs>
        <section>
          <div className={styles.sectionHeading}>
            <h2>{t('featured')}</h2>
            <div className={styles.toolbar}>
              <span aria-live="polite">{t('count', { count: visible.length })}</span>
              <Switch
                label={t('viewLabel')}
                options={[
                  { value: 'cards', label: t('cards') },
                  { value: 'list', label: t('list') },
                ]}
                value={view}
                onChange={setView}
              />
            </div>
          </div>
          {!current ? <EmptyState compact title={t('empty')} /> : view === 'cards' ? (
            <div className={styles.grid}>
              {visible.map((resource) => <ResourceCard key={resource.id} resource={resource} />)}
            </div>
          ) : (
            <div className={styles.listLayout}>
              <ul className={styles.resourceList} aria-label={t('resourceList')}>
                {visible.map((resource) => (
                  <li key={resource.id}>
                    <button type="button" className={styles.resourceRow}
                      aria-pressed={resource.id === current.id} aria-controls="learning-detail"
                      onClick={() => setSelectedId(resource.id)}>
                      <FileText size={22} aria-hidden="true" />
                      <span>
                        <strong>{t(resource.title)}</strong>
                        <small>{t(resource.category)} · PDF</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <div id="learning-detail" aria-live="polite">
                <ResourceCard resource={current} detail />
              </div>
            </div>
          )}
        </section>
      </div>
    </DockLayout>
  );
}

export const getStaticProps: GetStaticProps = async ({ locale }) => ({
  props: await serverSideTranslations(locale ?? 'cn', ['common', 'learning']),
});
