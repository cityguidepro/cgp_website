import Card from './index';
import styles from './index.module.scss';
import { ProviderCard } from '../DirectoryPage';
import { providers } from '../DirectoryPage/demo';

export default function CardExamples() {
  return (
    <div className={styles.examples}>
      <ProviderCard p={providers[0]} />
      <div>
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
    </div>
  );
}
