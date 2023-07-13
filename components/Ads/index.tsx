import React from 'react';
import styles from './index.module.scss';

type Props = {};

const Ads: React.FC<Props> = () => {
  return (
    <div className={styles.box}>
      <header>
        <h6 className={styles.h6}>
          Need help finding a <br /> REALTOR®?{' '}
        </h6>
        <p className={styles.p}>
          Browse thousands of local <br /> REALTORS®.
        </p>
      </header>
      <footer className={styles.footer}>
        <a className={styles.a} href="https://google.com" target="_blank">
          Get Started
        </a>
      </footer>
    </div>
  );
};

export default Ads;
