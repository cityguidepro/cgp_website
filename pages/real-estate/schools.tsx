import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import DockLayout from '@/components/Dock/Layout';
import EmptyState from '@/components/EmptyState';
import RealEstateNav from '@/components/RealEstateNav';
import styles from '@/styles/channels.module.scss';

export default function Schools() {
  return (
    <DockLayout>
      <div className={styles.channel}>
        <div className={styles.channelNav}>
          <RealEstateNav />
        </div>
        <EmptyState
          title="学区房与学校信息"
          description="学区边界、学校评分与附近 MLS 房源功能正在整理中。"
        />
      </div>
    </DockLayout>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
});
