import React from 'react';
import classnames from 'classnames';
import { useRouter } from 'next/router';

import PageContent from '@/components/PageContent';
import FooterSiteinfo from '@/components/FooterSiteinfo';
import styles from './index.module.css';
import { useTranslation } from 'next-i18next';

type Props = {};

const Header: React.FC<Props> = ({}) => {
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
              <a href="/about">{t('关于「城市指南」')}</a>
            </li>
            <li>
              <a href="/about/contact">{t('联系我们')}</a>
            </li>
            <li>
              <a href="/terms">{t('服务协议')}</a>
            </li>
            <li>
              <a href="/terms/privacy">{t('隐私政策')}</a>
            </li>
          </ul>

          <ul className={styles.links}>
            <li>
              <a href="/real-estate">{t('地产')}</a>
            </li>
            <li>
              <a href="/real-estate/agents">{t('地产经纪')}</a>
            </li>
            <li>
              <a href="/news">{t('资讯')}</a>
            </li>
          </ul>

          <ul className="links">
            <li>
              <a href="/local-service">{t('本地服务')} </a>
            </li>
            <li>
              <a href="/local-service/contractors">{t('承包商')}</a>
            </li>
          </ul>
        </div>
      </PageContent>
    </footer>
  );
};

export default Header;
