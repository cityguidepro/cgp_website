import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import styles from '@/styles/settings.module.scss';
import Layout from '@/components/Dock/Settings';

type Props = {};

export default function Help() {
  const { t } = useTranslation('common');
  return (
    <Layout>
      <div className={styles.help}>
        <header>
          <h2>City+Guide+Pro</h2>
          <p>{t('城市、指南和专业的人')}</p>
        </header>

        <p>
          {t('我们希望帮助在加拿大的华人更好的生活与工作')} <br />
          {t('通过建立平台,帮助专业的人建立品牌、接触更多客户')} <br />
          {t('连接专业的人与需要帮助的人们')} <br />
          {t('更好地分享知识和经验,帮助更多的人')} <br />
        </p>
      </div>
    </Layout>
  );
}

// This gets called on every request
export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
}) => ({
  props: {
    ...(await serverSideTranslations(locale ?? 'en', ['common'])),
  },
});
