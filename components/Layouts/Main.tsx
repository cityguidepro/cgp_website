import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MainNav from '@/components/MainNav';
import styles from './index.module.scss';
import { isLogin } from '@util';

type Props = {
  children?: React.ReactNode;
  title?: React.ReactNode;
  wrapClass?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
};

const Layout: React.FC<Props> = ({
  children,
  title,
  wrapClass = '',
  header,
  footer,
}) => {
  const [hasLogin, setHasLogin] = useState(false);
  useEffect(() => {
    setHasLogin(isLogin());
  }, []);
  return (
    <>
      <div className={styles.main}>
        {header ?? <Header />}

        <div className={`main ${wrapClass}`}>{children}</div>

        <div className={styles.footer}>
          {footer ?? <Footer />}
        </div>
      </div>
      {hasLogin && (
        <div className={styles.nav}>
          <MainNav />
        </div>
      )}
    </>
  );
};

export default Layout;
