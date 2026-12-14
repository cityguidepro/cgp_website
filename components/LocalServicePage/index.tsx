import { useTranslation } from 'next-i18next';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import Link from 'next/link';
import {
  AirplaneTilt,
  Car,
  Drop,
  House,
  Lightning,
  PaintBrush,
  Tree,
  Wind,
} from '@/components/icons';
import DockLayout from '@/components/Dock/Layout';
import LocalServiceNav from '@/components/LocalServiceNav';
import styles from '@/styles/channels.module.scss';
const services = [
  ['水管维修', Drop],
  ['电工服务', Lightning],
  ['暖气空调', Wind],
  ['房屋装修', House],
  ['油漆粉刷', PaintBrush],
  ['园艺维护', Tree],
  ['汽车服务', Car],
  ['搬家清洁', AirplaneTilt],
] as const;
const projects = ['厨房翻新', '浴室翻新', '地下室装修', '新屋建造'];
export default function LocalServicePage() {
  const { t } = useTranslation('common');
  return (
    <DockLayout>
      <div className={styles.channel}>
        <div className={styles.channelNav}>
          <LocalServiceNav />
        </div>
        <section className={styles.serviceHero}>
          <p className={styles.subtle}>{t('本地服务')}</p>
          <h1>{t('找到值得信赖的本地专业服务')}</h1>
          <p className={styles.subtle}>
            {t('浏览大温地区经过整理的维修、装修与生活服务。')}
          </p>
          <div className={styles.filters}>
            <input placeholder={t('需要什么服务？')} />
            <input placeholder={t('城市或邮编')} />
            <button className={styles.primary}>{t('搜索服务')}</button>
          </div>
        </section>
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
          <Link
            className={styles.primary}
            style={{
              display: 'inline-flex',
              width: 'auto',
              padding: '0 20px',
              alignItems: 'center',
            }}
            href="/local-service/contractors"
          >
            {t('浏览全部本地承包商')}
          </Link>
        </section>
      </div>
    </DockLayout>
  );
}
