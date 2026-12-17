import { useState } from 'react';
import NewsCard from '../News/Card';
import Card from './index';
import styles from './index.module.scss';
import { ProviderCard, ProviderListItem } from '../DirectoryPage';
import { providers } from '../DirectoryPage/demo';
import { FollowCard, PostCard } from '../LoggedInHome';
import { PalActivityCard } from '../PalPage';
import { MarketProductCard } from '../MarketPage';
import { properties, PropertyCard } from '../RealEstatePage';
import { ContractorCard, pros } from '../ContractorsPage';
import { agents, RealEstateAgentCard } from '../RealEstateAgents';
import { demoPosts } from '@/utils/demo-posts';
import { marketProducts, palActivities } from '@/utils/demo-listings';

export default function CardExamples() {
  const [saved, setSaved] = useState(false);
  const examples = [
    {
      title: '首页 · 发现',
      layout: 'compactExample',
      card: <PostCard post={demoPosts[0]} />,
    },
    {
      title: '首页 · 关注',
      layout: 'wideExample',
      card: (
        <FollowCard
          post={demoPosts.find((post) => post.type === 'text') ?? demoPosts[0]}
        />
      ),
    },
    {
      title: '新闻',
      layout: 'wideExample',
      card: <NewsCard post={demoPosts[1]} sample />,
    },
    {
      title: '找搭子',
      layout: 'wideExample',
      card: <PalActivityCard activity={palActivities[0]} />,
    },
    {
      title: '二手好物',
      layout: 'wideExample',
      card: <MarketProductCard product={marketProducts[0]} />,
    },
    {
      title: '地产 · 房源',
      layout: 'compactExample',
      card: (
        <PropertyCard
          property={properties[0]}
          saved={saved}
          onToggleSaved={() => setSaved((value) => !value)}
        />
      ),
    },
    {
      title: '本地服务 · 承包商',
      layout: 'mediumExample',
      card: <ContractorCard pro={pros[0]} />,
    },
    {
      title: '地产 · 经纪',
      layout: 'compactExample',
      card: <RealEstateAgentCard agent={agents[0]} />,
    },
    {title:'服务商目录 · 紧凑列表',layout:'wideExample',card:<ProviderListItem p={providers[0]}/>},
    {
      title: 'Global Trade · 服务商目录',
      layout: 'wideExample',
      card: <ProviderCard p={providers[0]} />,
    },
  ];

  return (
    <div className={styles.examples}>
      <div className={styles.baseExamples}>
        <Card>
          <strong>标准卡片 · 16px</strong>
          <p>服务商、二手好物、社区动态</p>
        </Card>
        <Card variant="spacious">
          <strong>宽松卡片 · 24px</strong>
          <p>找搭子、详情、经纪人</p>
        </Card>
        <Card variant="media">
          <div style={{ background: 'var(--color-kale100)', height: 44 }} />
          <div style={{ padding: 12 }}>
            <strong>通栏图片 · 0px</strong>
            <p>房源与图文展示</p>
          </div>
        </Card>
      </div>
      {examples.map(({ title, layout, card }) => (
        <section key={title} className={styles[layout]}>
          <h3 className={styles.exampleTitle}>{title}</h3>
          {card}
        </section>
      ))}
    </div>
  );
}
