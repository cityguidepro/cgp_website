import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import styles from '@/styles/settings.module.scss';
import Layout from '@/components/Dock/Settings';
import Link from 'next/link';
import { ArrowRight, Cookie, FileText, House, ShieldCheck, Users } from '@phosphor-icons/react';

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
        <section className={styles.helpLinks}>
          <h2>{t('政策与规则')}</h2>
          <div>
            <Link href="/legal/privacy" target="_blank" rel="noopener noreferrer"><ShieldCheck size={22} /><span><strong>{t('隐私政策')}</strong><small>{t('了解个人资料的收集、使用和管理方式')}</small></span><ArrowRight size={18} /></Link>
            <Link href="/legal/terms" target="_blank" rel="noopener noreferrer"><FileText size={22} /><span><strong>{t('用户协议')}</strong><small>{t('了解使用网站和账号时的基本条款')}</small></span><ArrowRight size={18} /></Link>
            <Link href="/legal/cookies" target="_blank" rel="noopener noreferrer"><Cookie size={22} /><span><strong>{t('Cookie/追踪说明')}</strong><small>{t('管理登录、偏好和分析技术')}</small></span><ArrowRight size={18} /></Link>
            <Link href="/legal/content-guidelines" target="_blank" rel="noopener noreferrer"><Users size={22} /><span><strong>{t('内容发布规范')}</strong><small>{t('查看社区内容和交易信息发布规则')}</small></span><ArrowRight size={18} /></Link>
            <Link href="/legal/real-estate-disclaimer" target="_blank" rel="noopener noreferrer"><House size={22} /><span><strong>{t('房源信息和演示数据免责声明')}</strong><small>{t('了解房源数据范围和独立核验要求')}</small></span><ArrowRight size={18} /></Link>
          </div>
        </section>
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
