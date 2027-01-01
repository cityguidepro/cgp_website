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

const categories = ['all', 'language', 'math', 'english', 'printables', 'other'] as const;
type Category = (typeof categories)[number];
type Material = { id: number; title: string; summary?: string; category?: string; images: string[]; pdfUrl?: string | null };

const starterResources = [
  {
    id: 'quatrains',
    category: 'language',
    printable: true,
    title: 'poemsTitle',
    summary: 'poemsSummary',
    cover: 'poemsCover',
    images: [] as string[],
    pdfUrl: '/小学必背24首五言绝句-A4打印版.pdf',
  },
] satisfies { id: string; category: Exclude<Category, 'all' | 'printables'>; printable: boolean; title: string; summary: string; cover: string; images: string[]; pdfUrl?: string | null }[];

type Resource = { id: string; category: Category; printable: boolean; title: string; summary: string; cover: string; images: string[]; pdfUrl?: string | null; translated?: boolean };

function ResourceCard({ resource, detail = false }: {
  resource: Resource;
  detail?: boolean;
}) {
  const { t } = useTranslation('learning');
  return (
    <Card variant="media" className={detail ? styles.detail : undefined}>
      {resource.images.length > 0 ? (
        <div className={styles.gallery}>
          {resource.images.map((href, index) => (
            <img key={href} src={href} alt={t('imageAlt', { title: resource.translated ? t(resource.title) : resource.title, count: index + 1 })}
              loading="lazy" draggable={false} />
          ))}
        </div>
      ) : !detail && (
        <div className={styles.preview} aria-hidden="true">
          <strong>{resource.translated ? t(resource.cover) : resource.cover}</strong>
        </div>
      )}
      <div className={styles.cardBody}>
        <div className={styles.meta}><span>{t(resource.category)}</span></div>
        <h3>{resource.translated ? t(resource.title) : resource.title}</h3>
        <p>{resource.translated ? t(resource.summary) : resource.summary}</p>
        {resource.pdfUrl && (
          <div>
            <CgpButtonLink href={resource.pdfUrl} download size="sm">{t('download')}</CgpButtonLink>
          </div>
        )}
      </div>
    </Card>
  );
}

export default function LearningHome({ materials }: { materials: Material[] | null }) {
  const { t } = useTranslation('learning');
  const [category, setCategory] = useState<Category>('all');
  const [view, setView] = useState<'cards' | 'list'>('cards');
  const [selectedId, setSelectedId] = useState<string>();
  const resources: Resource[] = materials === null
    ? starterResources.map((resource) => ({ ...resource, translated: true }))
    : materials.map((material): Resource => {
        const starter = starterResources.find((resource) =>
          resource.id === 'quatrains' &&
          material.title === '小学必背24首五言绝句 · A4打印版' &&
          material.summary === '适合小学阶段背诵与打印使用的古诗资料。',
        );
        return {
          id: `material-${material.id}`,
          title: starter?.title ?? material.title,
          summary: starter?.summary ?? material.summary ?? '',
          cover: starter?.cover ?? material.title,
          images: material.images,
          pdfUrl: material.pdfUrl,
          category: categories.find((item) => item === material.category) || 'other',
          printable: Boolean(starter?.printable || material.category === 'printables'),
          translated: Boolean(starter),
        };
      });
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
                        <strong>{resource.translated ? t(resource.title) : resource.title}</strong>
                        <small>{t(resource.category)}</small>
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

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  const hub = process.env.CGP_LEARN_HUB || (process.env.NODE_ENV === 'development'
    ? 'http://127.0.0.1:3021' : 'https://admin.cityguidepro.ca');
  let materials: Material[] | null = null;
  try {
    const response = await fetch(new URL('/api/learning-catalog', hub), { signal: AbortSignal.timeout(4000) });
    if (response.ok) {
      const result = (await response.json()).materials as (Omit<Material, 'images'> & { imageCount?: number })[] | undefined;
      materials = result?.map(({ imageCount, ...material }) => ({
        id: material.id, title: material.title, summary: material.summary ?? '', category: material.category ?? 'other', pdfUrl: material.pdfUrl ?? null,
        images: Array.from({ length: Math.min(imageCount ?? 0, 8) }, (_, index) =>
          new URL(`/api/learning-catalog?id=${material.id}&image=${index}`, hub).href),
      })) ?? null;
    }
  } catch {
    // Keep the starter card visible during a catalog outage.
  }
  return { props: { ...await serverSideTranslations(locale ?? 'cn', ['common', 'learning']), materials }, revalidate: 60 };
};
