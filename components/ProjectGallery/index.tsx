import React from 'react';
import { useTranslation } from 'next-i18next';
import styles from './index.module.scss';

const demo3 = '/demo3.png';

type Props = {};

const ProjectGallery: React.FC<Props> = ({}) => {
  const { t } = useTranslation('common');
  const list = [demo3, demo3, demo3];
  return (
    <div className={styles.contractor}>
      <div className={styles.gallery}>
        {list.map((img, index) => (
          <img src={img} key={index} alt="gallery" />
        ))}
      </div>
      <footer className={styles.footer}>
        <h3 className={styles.title}>{t(`浴室翻新`)}</h3>
        <p>
          <span className={styles.date}>11/06/2018</span>
          <span className={styles.dot}>·</span>
          <span className={styles.price}>$15,100</span>
        </p>
      </footer>
    </div>
  );
};

export default ProjectGallery;
