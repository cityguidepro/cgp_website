import Button from '@/components/Button';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import DockLayout from '@/components/Dock/Layout';
import LocalServiceNav from '@/components/LocalServiceNav';
import Select from '@/components/Select';
import styles from '@/styles/channels.module.scss';
export const pros = [
  {
    name: 'Mike 郭师傅',
    service: '浴室翻新',
    area: 'Vancouver',
    language: '中文',
  },
  {
    name: 'Pacific Home Renovation',
    service: '房屋装修',
    area: 'Burnaby',
    language: 'English',
  },
  {
    name: '大温水电维修',
    service: '水管维修',
    area: 'Richmond',
    language: '中文',
  },
  {
    name: 'North Shore Construction',
    service: '新屋建造',
    area: 'North Vancouver',
    language: 'English',
  },
  {
    name: 'Evergreen Heating',
    service: '暖气空调',
    area: 'Coquitlam',
    language: '中文',
  },
  {
    name: 'Richmond Painting',
    service: '油漆粉刷',
    area: 'Richmond',
    language: '中文',
  },
];
export function ContractorCard({
  pro,
  index = 0,
}: {
  pro: (typeof pros)[number];
  index?: number;
}) {
  const { t } = useTranslation('common');
  return (
    <article className={styles.contractor}>
      <div className={styles.contractorHead}>
        <img
          src={
            index % 2 ? '/figma/pal/avatar-2.png' : '/figma/pal/avatar-1.png'
          }
          alt={pro.name}
        />
        <div>
          <h2>{pro.name}</h2>
          <p className={styles.rating}>
            ★★★★☆{' '}
            <span className={styles.subtle}>
              {8 + index} {t('条评论')}
            </span>
          </p>
          <small>
            {pro.service} · {pro.area} · {pro.language}
          </small>
        </div>
      </div>
      <div className={styles.workSamples}>
        <img src="/figma/home/bathroom.jpg" alt="浴室翻新" />
        <img src="/figma/home/house.jpg" alt="房屋项目" />
      </div>
      <Button type="button" filled fullWidth className={styles.primary}>{t('获取报价')}</Button>
    </article>
  );
}

export default function ContractorsPage() {
  const router = useRouter();
  const { t } = useTranslation('common');
  const initialService =
    typeof router.query.service === 'string'
      ? router.query.service
      : '全部职业';
  const [service, setService] = useState(initialService);
  const [area, setArea] = useState('全部区域');
  const [language, setLanguage] = useState('全部语言');
  const filtered = useMemo(
    () =>
      (DEMO_CONTENT_ENABLED ? pros : []).filter(
        (pro) =>
          (service === '全部职业' || pro.service === service) &&
          (area === '全部区域' || pro.area === area) &&
          (language === '全部语言' || pro.language === language),
      ),
    [service, area, language],
  );
  useEffect(() => {
    if (typeof router.query.service === 'string')
      setService(router.query.service);
  }, [router.query.service]);
  return (
    <DockLayout>
      <div className={styles.channel}>
        <div className={styles.channelNav}>
          <LocalServiceNav />
        </div>
        <section className={styles.panel}>
          <p className={styles.subtle}>{t('本地服务 › 承包商列表')}</p>
          <h1 className={styles.title}>{t('大温地区优质承包商')}</h1>
          <div className={styles.filters}>
            <Select
              value={service}
              onChange={setService}
              options={[
                '全部职业',
                '浴室翻新',
                '房屋装修',
                '水管维修',
                '新屋建造',
                '暖气空调',
                '油漆粉刷',
              ].map((item) => ({ value: item, text: t(item) }))}
            />
            <Select
              value={area}
              onChange={setArea}
              options={[
                '全部区域',
                'Vancouver',
                'Burnaby',
                'Richmond',
                'North Vancouver',
                'Coquitlam',
              ].map((item) => ({ value: item, text: t(item) }))}
            />
            <Select
              value={language}
              onChange={setLanguage}
              options={['全部语言', '中文', 'English'].map((item) => ({
                value: item,
                text: t(item),
              }))}
            />
          </div>
        </section>
        <p className={styles.subtle} style={{ marginTop: 24 }}>
          {t('找到')} {filtered.length} {t('位服务商')}
        </p>
        <section className={styles.contractors}>
          {filtered.map((pro, index) => (
            <ContractorCard key={pro.name} pro={pro} index={index} />
          ))}
        </section>
      </div>
    </DockLayout>
  );
}
