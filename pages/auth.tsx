import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Main from '@/components/Layouts/Main';
import PageContent from '@/components/PageContent';
import CardLogin from '@/components/CardLogin';
import Footer from '@/components/Footer';
import TopbarSurface from '@/components/TopbarActions/TopbarSurface';
import CommunityTopbarStart from '@/components/TopbarActions/CommunityTopbarStart';
import TopbarActions from '@/components/TopbarActions';
import dockStyles from '@/components/Dock/layout.module.scss';
import Link from 'next/link';
import styles from '@/styles/auth.module.scss';

type Props = {
  next: string;
};

const Auth: React.FC<Props> = ({ next }) => {
  const { t } = useTranslation('common');
  return (
    <Main header={
      <TopbarSurface className={`${dockStyles.topbar} ${styles.topbar}`}>
        <CommunityTopbarStart showModules={false} />
        <TopbarActions showLogin={false} />
      </TopbarSurface>
    } footer={<Footer showChannels showLandAcknowledgment />}>
      <PageContent>
        <div className={styles.login}>
          <CardLogin expand next={next} showSocialLogin={false} />
          <footer className={styles.authFooter}>
            <span>{t('CityGuidePro 社区平台')}</span>
            <span aria-hidden="true">·</span>
            <Link href="/admin">{t('管理员入口')}</Link>
          </footer>
        </div>
      </PageContent>
    </Main>
  );
};

// This gets called on every request
export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
  query,
}) => {
  const { next } = query;
  return {
    props: {
      ...(await serverSideTranslations(locale ?? 'en', ['common'])),
      next: (next as string) || '/',
    },
  };
};
export default Auth;
