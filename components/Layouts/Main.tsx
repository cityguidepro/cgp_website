import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MainNav from '@/components/MainNav';
import styles from './index.module.scss';
import { isLogin } from '@util';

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
    <>
      <div className={styles.main}>
        <Header />

        <div className={`main ${wrapClass}`}>{children}</div>

        <div className={styles.footer}>
          <Footer />
        </div>
      </div>
      {isLogin() && (
        <div className={styles.nav}>
          <MainNav />
        </div>
      )}
    </>
  );
};

export default Layout;
