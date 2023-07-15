import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import styles from './index.module.scss';

type Props = {
  children?: React.ReactNode;
  title?: React.ReactNode;
  wrapClass?: string;
  footer?: React.ReactNode;
};

const Layout: React.FC<Props> = ({
  children,
  // title,
  wrapClass = '',
  footer,
}) => {
  return (
    <div className={styles.main}>
      <Header />

      <div className={`main ${wrapClass}`}>{children}</div>

      <div className={styles.footer}>
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
