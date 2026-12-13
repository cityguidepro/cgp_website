import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import React from 'react';
import { useTranslation } from 'next-i18next';
import ImagesSlider from '@/components/ImagesSlider';
import styles from './index.module.scss';

type Props = {};

const list = [
  '/demo3.png',
  '/demo3.png',
  '/demo3.png',
  '/demo3.png',
  '/demo3.png',
];

const Cases: React.FC<Props> = () => {
  const { t } = useTranslation('common');
  if (!DEMO_CONTENT_ENABLED) return <p>暂无已发布的案例。</p>;
  return (
    <div className={styles.cases}>
      <ul>
        {[1, 2, 3, 4].map((item) => (
          <li key={item}>
            <ImagesSlider list={list} />
            <footer>
              <h3>{t('浴室翻新')}</h3>
              <p>
                <span className="date">11/06/2018</span>
                <span className="dot">·</span>
                <span className="price">$15,100</span>
              </p>
            </footer>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Cases;
