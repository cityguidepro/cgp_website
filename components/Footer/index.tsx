import React from 'react';
import Link from 'next/link';
import classnames from 'classnames';
import { useRouter } from 'next/router';

import PageContent from '@/components/PageContent';
import FooterSiteinfo from '@/components/FooterSiteinfo';
import styles from './index.module.css';
import { useTranslation } from 'next-i18next';

type Props = {};

const Footer: React.FC<Props> = ({}) => {
  const router = useRouter();
  const { t } = useTranslation('common');
  const isIntro = router.pathname.startsWith('/introduction');
  const customClassName = classnames(styles.footer, isIntro ? 'intro' : '');

  return (
    <footer className={customClassName}>
      <PageContent>
        <div className={styles.content}>
          <div className={styles.info}>
            <FooterSiteinfo />
          </div>

          <ul className={styles.links}>
            <li>
              <Link href="/about">{t('关于「城市指南」')}</Link>
            </li>
            <li>
              <Link href="/about/contact">{t('联系我们')}</Link>
            </li>
            <li>
              <Link href="/terms">{t('服务协议')}</Link>
            </li>
            <li>
              <Link href="/terms/privacy">{t('隐私政策')}</Link>
            </li>
          </ul>

          <ul className={styles.links}>
            <li>
              <Link href="/real-estate">{t('地产')}</Link>
            </li>
            <li>
              <Link href="/real-estate/agents">{t('地产经纪')}</Link>
            </li>
            <li>
              <Link href="/news">{t('资讯')}</Link>
            </li>
          </ul>

          <ul className="links">
            <li>
              <Link href="/local-service">{t('本地服务')} </Link>
            </li>
            <li>
              <Link href="/local-service/contractors">{t('承包商')}</Link>
            </li>
          </ul>
        </div>
      </PageContent>
    </footer>
  );
};

export default Footer;
