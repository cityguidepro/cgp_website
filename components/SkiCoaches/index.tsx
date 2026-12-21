import Button from '@/components/Button';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import { useMemo, useState } from 'react';
import { useTranslation } from 'next-i18next';
import DockLayout from '@/components/Dock/Layout';
import SkiGuideNav from '@/components/SkiGuideNav';
import SearchInput from '@/components/SearchInput';
import Select from '@/components/Select';
import styles from '@/styles/channels.module.scss';
export const agents = [
  {
    name: 'Gary Baars',
    company: '滑雪学校（示例）',
    region: '大温地区',
    business: '单板',
    language: 'English',
    specialty: '温哥华 · 双板入门',
  },
  {
    name: 'Mike Guo',
    company: '滑雪学校（示例）',
    region: '大温地区',
    business: '双板',
    language: '中文',
    specialty: '大温地区 · 儿童课程',
  },
  {
    name: 'Kathleen Chen',
    company: '滑雪学校（示例）',
    region: '大温地区',
    business: '私教',
    language: '中文',
    specialty: '列治文 · 单板入门',
  },
  {
    name: 'Vincent Li',
    company: '滑雪学校（示例）',
    region: '大温地区',
    business: '单板',
    language: '中文',
    specialty: '本拿比 · 刻滑训练',
  },
  {
    name: 'Amy Zhang',
    company: '滑雪学校（示例）',
    region: '大多地区',
    business: '双板',
    language: '中文',
    specialty: '多伦多 · 初级课程',
  },
  {
    name: 'David Wang',
    company: '滑雪学校（示例）',
    region: '大温地区',
    business: '双板',
    language: 'English',
    specialty: '北温哥华 · 高级课程',
  },
];
export function SkiCoachCard({
  agent,
  index = 0,
}: {
  agent: (typeof agents)[number];
  index?: number;
}) {
  const { t } = useTranslation('common');
  return (
    <article className={styles.agent}>
      <div className={styles.agentHead}>
        <img
          src={
            index % 2 ? '/figma/pal/avatar-2.png' : '/figma/pal/avatar-1.png'
          }
          alt={agent.name}
        />
        <div>
          <h2>{agent.name}</h2>
          <span className={styles.rating}>★★★★★</span>
        </div>
      </div>
      <p>{agent.company}</p>
      <div className={styles.agentMeta}>
        <span>{t('滑雪教练')}</span>
        <span>{t('示例资料')}</span>
      </div>
      <p>
        {agent.specialty} · {agent.business} · {agent.language}
      </p>
      <Button type="button" filled fullWidth className={styles.primary}>{t('联系教练')}</Button>
    </article>
  );
}

export default function SkiCoaches() {
  const { t } = useTranslation('common');
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('全部地区');
  const [business, setBusiness] = useState('全部业务');
  const [language, setLanguage] = useState('全部语言');
  const filtered = useMemo(
    () =>
      (DEMO_CONTENT_ENABLED ? agents : []).filter(
        (agent) =>
          (!query ||
            `${agent.name} ${agent.company}`
              .toLowerCase()
              .includes(query.toLowerCase())) &&
          (region === '全部地区' || agent.region === region) &&
          (business === '全部业务' || agent.business === business) &&
          (language === '全部语言' || agent.language === language),
      ),
    [query, region, business, language],
  );
  return (
    <DockLayout>
      <div className={styles.channel}>
        <div className={styles.channelNav}>
          <SkiGuideNav />
        </div>
        <section className={styles.panel}>
          <h1 className={styles.title}>{t('寻找专业滑雪教练')}</h1>
          <p className={styles.subtle}>
            {t('按地区、课程类型和沟通语言寻找适合你的滑雪教练。')}
          </p>
          <div className={styles.filters}>
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder={t('搜索教练姓名或学校')}
            />
            <Select
              value={region}
              onChange={setRegion}
              options={['全部地区', '大温地区', '大多地区'].map((item) => ({
                value: item,
                text: t(item),
              }))}
            />
            <Select
              value={business}
              onChange={setBusiness}
              options={['全部业务', '双板', '单板', '私教'].map((item) => ({
                value: item,
                text: t(item),
              }))}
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
        <section className={styles.grid}>
          {filtered.map((agent, index) => (
            <SkiCoachCard key={agent.name} agent={agent} index={index} />
          ))}
        </section>
      </div>
    </DockLayout>
  );
}
