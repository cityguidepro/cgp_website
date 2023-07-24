import React from 'react';
import styles from './index.module.scss';

type Props = {
  list: string[];
};

const ImagesSlider: React.FC<Props> = ({ list = [] }) => {
  return (
    <div className={styles.gallery}>
      <div className={styles.figures}>
        {list.map((item, index) => (
          <img key={index} src={item} alt="recommanded estate picture" />
        ))}
      </div>

      <div className={styles.dots}>
        {list.map((img, index) => (
          <span key={index}></span>
        ))}
      </div>
    </div>
  );
};

export default ImagesSlider;
