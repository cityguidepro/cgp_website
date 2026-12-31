import { CgpInput } from '@/shared/cgp/controls';
import { PageHeader } from '@/shared/cgp/PageHeader';
import Button from '@/components/Button';
import { useTranslation } from 'next-i18next';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import Link from 'next/link';
import { services } from './services';
import DockLayout from '@/components/Dock/Layout';
import LocalServiceNav from '@/components/LocalServiceNav';
import styles from '@/styles/channels.module.scss';
const projects = ['厨房翻新', '浴室翻新', '地下室装修', '新屋建造'];
export default function LocalServicePage() {
  const { t } = useTranslation('common');
  return (
    <DockLayout>
      <div className={styles.channel}>
        <div className={styles.channelNav}>
          <LocalServiceNav />
        </div>
        <PageHeader
          eyebrow={t('本地服务')}
          title={t('找到值得信赖的本地专业服务')}
          description={t('浏览大温地区经过整理的维修、装修与生活服务。')}
        >
          <div className="cgp-page-header__search">
            <CgpInput aria-label={t('需要什么服务？')} placeholder={t('需要什么服务？')} />
            <CgpInput aria-label={t('城市或邮编')} placeholder={t('城市或邮编')} />
            <Button type="button" filled>{t('搜索服务')}</Button>
          </div>
        </PageHeader>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{t('即时上门维修服务')}</h2>
          <div className={styles.serviceCategories}>
            {services.map(([label, Icon]) => (
              <Link
                href={`/local-service/contractors?service=${encodeURIComponent(
                  label,
                )}`}
                className={styles.serviceCard}
                key={label}
              >
                <span className={styles.serviceIcon}>
                  <Icon size={22} aria-hidden="true" />
                </span>
                <strong>{t(label)}</strong>
                <span>{t('查看服务商')}</span>
              </Link>
            ))}
          </div>
        </section>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{t('装修和新建服务')}</h2>
          <div className={styles.projects}>
            {projects.map((name, i) => (
              <Link
                href={`/local-service/contractors?service=${encodeURIComponent(
                  name,
                )}`}
                className={styles.project}
                key={name}
              >
                {DEMO_CONTENT_ENABLED && (
                  <img
                    src={
                      i % 2
                        ? '/figma/home/bathroom.jpg'
                        : '/figma/home/house.jpg'
                    }
                    alt=""
                  />
                )}
                <strong>{t(name)}</strong>
              </Link>
            ))}
          </div>
        </section>
        <section className={styles.section}>
          <Button filled className={styles.primary} href="/local-service/contractors">
            {t('浏览全部本地承包商')}
          </Button>
        </section>
      </div>
    </DockLayout>
  );
}
