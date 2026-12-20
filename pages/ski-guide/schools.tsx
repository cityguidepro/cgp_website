import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import DockLayout from '@/components/Dock/Layout';
import EmptyState from '@/components/EmptyState';
import SkiGuideNav from '@/components/SkiGuideNav';
import styles from '@/styles/channels.module.scss';

export default function Schools() {
  return (
    <DockLayout>
      <div className={styles.channel}>
        <div className={styles.channelNav}>
          <SkiGuideNav />
        </div>
        <EmptyState
          title="滑雪学校与课程"
          description="滑雪学校、课程和附近雪场信息正在整理中。"
        />
      </div>
    </DockLayout>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
});
