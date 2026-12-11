import Router from 'next/router';
import { useEffect, useState } from 'react';
import styles from './route-progress.module.scss';

export default function RouteProgress() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let timer: number | undefined;
    let pending: string | undefined;
    const start = (url: string) => {
      pending = url;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setVisible(true), 300);
    };
    const finish = (url: string) => {
      if (url !== pending) return;
      pending = undefined;
      window.clearTimeout(timer);
      setVisible(false);
    };
    const error = (_error: unknown, url: string) => finish(url);
    Router.events.on('routeChangeStart', start);
    Router.events.on('routeChangeComplete', finish);
    Router.events.on('routeChangeError', error);
    return () => {
      window.clearTimeout(timer);
      Router.events.off('routeChangeStart', start);
      Router.events.off('routeChangeComplete', finish);
      Router.events.off('routeChangeError', error);
    };
  }, []);
  return visible ? (
    <div className={styles.bar} role="progressbar" aria-label="加载页面" />
  ) : null;
}
