import Button from '@/components/Button';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import { useMemo, useState } from 'react';
import { useTranslation } from 'next-i18next';
import DockLayout from '@/components/Dock/Layout';
import RealEstateNav from '@/components/RealEstateNav';
import SearchInput from '@/components/SearchInput';
import Select from '@/components/Select';
import styles from '@/styles/channels.module.scss';
export const agents = [
  {
    name: 'Gary Baars',
    company: 'Homelife Advantage Realty Ltd',
    region: '大温地区',
    business: '卖房',
    language: 'English',
    specialty: '温哥华 · 独立屋',
  },
  {
    name: 'Mike Guo',
    company: 'RE/MAX City Realty',
    region: '大温地区',
    business: '买房',
    language: '中文',
    specialty: '大温地区 · 公寓',
  },
  {
    name: 'Kathleen Chen',
    company: 'Sutton Group',
    region: '大温地区',
    business: '租赁',
    language: '中文',
    specialty: '列治文 · 联排别墅',
  },
  {
    name: 'Vincent Li',
    company: 'Royal Pacific Realty',
    region: '大温地区',
    business: '卖房',
    language: '中文',
    specialty: '本拿比 · 投资物业',
  },
  {
    name: 'Amy Zhang',
    company: 'Macdonald Realty',
    region: '大多地区',
    business: '买房',
    language: '中文',
    specialty: '多伦多 · 新房',
  },
  {
    name: 'David Wang',
    company: 'Oakwyn Realty',
    region: '大温地区',
    business: '买房',
    language: 'English',
    specialty: '北温哥华 · 豪宅',
  },
];
export function RealEstateAgentCard({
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
        <span>{t('持牌经纪')}</span>
        <span>{t('实名认证')}</span>
      </div>
      <p>
        {agent.specialty} · {agent.business} · {agent.language}
      </p>
      <Button type="button" filled fullWidth className={styles.primary}>{t('联系经纪')}</Button>
    </article>
  );
}

export default function RealEstateAgents() {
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
          <RealEstateNav />
        </div>
        <section className={styles.panel}>
          <h1 className={styles.title}>{t('寻找专业地产经纪')}</h1>
          <p className={styles.subtle}>
            {t('按服务地区、业务类型和沟通语言寻找适合你的 REALTOR®。')}
          </p>
          <div className={styles.filters}>
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder={t('搜索经纪姓名或公司')}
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
              options={['全部业务', '买房', '卖房', '租赁'].map((item) => ({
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
            <RealEstateAgentCard key={agent.name} agent={agent} index={index} />
          ))}
        </section>
      </div>
    </DockLayout>
  );
}
