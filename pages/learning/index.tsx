import type { GetStaticProps } from 'next';
import Head from 'next/head';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import DockLayout from '@/components/Dock/Layout';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { PillTabs, PillTab } from '@/components/PillTabs';
import styles from '@/styles/learning.module.scss';

export default function LearningHome() {
  const { t } = useTranslation('learning');
  return (
    <DockLayout>
      <Head>
        <title>{t('title')} | CityGuidePro</title>
        <meta name="description" content={t('summary')} />
      </Head>
      <div className={styles.page}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>{t('eyebrow')}</p>
          <h1>{t('title')}</h1>
          <p>{t('summary')}</p>
        </header>
        <PillTabs label={t('categoryLabel')}>
          <PillTab active>{t('all')}</PillTab>
          <PillTab active={false}>{t('language')}</PillTab>
          <PillTab active={false}>{t('math')}</PillTab>
          <PillTab active={false}>{t('english')}</PillTab>
          <PillTab active={false}>{t('printables')}</PillTab>
        </PillTabs>
        <section>
          <div className={styles.sectionHeading}>
            <h2>{t('featured')}</h2>
            <span>{t('count', { count: 1 })}</span>
          </div>
          <div className={styles.grid}>
            <Card className={styles.card}>
              <div className={styles.preview} aria-hidden="true"><span>PDF</span><strong>五言绝句</strong><small>A4 · 6 pages</small></div>
              <div className={styles.cardBody}>
                <div className={styles.meta}><span>{t('language')}</span><span>PDF</span></div>
                <h3>{t('poemsTitle')}</h3>
                <p>{t('poemsSummary')}</p>
                <div className={styles.cardFooter}>
                  <span>{t('free')}</span>
                  <Button href="/小学必背24首五言绝句-A4打印版.pdf" download filled size="small">{t('download')}</Button>
                </div>
              </div>
            </Card>
          </div>
        </section>
      </div>
    </DockLayout>
  );
}

export const getStaticProps: GetStaticProps = async ({ locale }) => ({
  props: await serverSideTranslations(locale ?? 'cn', ['common', 'learning']),
});
