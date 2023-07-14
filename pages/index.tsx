import Image from 'next/image';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Main from '@/components/Layouts/Main';
import PageContent from '@/components/PageContent';
import Button from '@/components/Button';
import HomeBanner from '@/components/HomeBanner';
import CardAgent from '@/components/CardAgent';
import CardContractor from '@/components/CardContractor';
import Rating from '@/components/Rating';
import styles from '@/styles/index.module.scss';

type Props = {};

export default function Home() {
  const { t } = useTranslation('common');
  return (
    <Main>
      <PageContent>
        <section className={styles.banners}>
          <HomeBanner
            cover={<img slot="cover" src="/demo1.png" alt="CG agents" />}
            content={
              <div slot="content">
                <h2>CG Agents</h2>
                <p className="keywords">{t('地产经纪 一站式 业务管理平台')}</p>
                <p className={styles.more}>
                  <Button href="/auth#register">{t(`入驻平台`)}</Button>
                  <Button href="/introduction/cg-agents" light>
                    {t(`了解更多`)}
                  </Button>
                </p>
              </div>
            }
          />
          <HomeBanner
            flip
            cover={<img slot="cover" src="/demo2.png" alt="CG agents" />}
            content={
              <div slot="content">
                <h2>CG Pro</h2>
                <p className="keywords">
                  {t('建筑承包商 专业高效的 项目管理工具')}
                </p>
                <p className={styles.more}>
                  <Button href="/auth#register">{t(`入驻平台`)}</Button>
                  <Button href="/introduction/cg-contractor" light>
                    {t(`了解更多`)}
                  </Button>
                </p>
              </div>
            }
          />
        </section>
        <section className={styles.agents}>
          <h2 className={styles.title}>
            {t(`大温地区优质地产经纪`)}{' '}
            <a href="/real-estate/agents" className={styles.moreLink}>
              {t(`查看更多`)}
            </a>
          </h2>
          <div className={styles.grid}>
            <CardAgent />
            <CardAgent />
            <CardAgent />
            <CardAgent />
            <CardAgent />
            <CardAgent />
          </div>
        </section>
        <section className={styles.contractors}>
          <h2 className={styles.title}>
            {t('大温地区优质承包商')}{' '}
            <a href="/local-service/contractors" className={styles.moreLink}>
              {t(`查看更多`)}
            </a>
          </h2>
          <div className={styles.grid}>
            <CardContractor />
            <CardContractor />
            <CardContractor />
            <CardContractor />
            <CardContractor />
            <CardContractor />
          </div>
        </section>
      </PageContent>
    </Main>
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
