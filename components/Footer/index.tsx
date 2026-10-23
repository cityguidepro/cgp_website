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
              <Link href="/platform">{t('平台介绍')}</Link>
            </li>
            <li>
              <Link href="/about">{t('关于「城市指南」')}</Link>
            </li>
            <li>
              <Link href="/about/contact">{t('联系我们')}</Link>
            </li>
            <li>
              <Link href="/legal/terms">{t('用户协议')}</Link>
            </li>
            <li>
              <Link href="/legal/privacy">{t('隐私政策')}</Link>
            </li>
            <li><Link href="/legal/cookies">{t('Cookie/追踪说明')}</Link></li>
            <li><Link href="/design-system">CGP Design System</Link></li>
            <li><Link href="/docs">{t('文档中心')}</Link></li>
          </ul>

          <ul className={styles.links}>
            <li><Link href="/legal/content-guidelines">{t('内容发布规范')}</Link></li>
            <li>
              <Link href="/news">{t('资讯')}</Link>
            </li>
          </ul>
        </div>
      </PageContent>
    </footer>
  );
};

export default Footer;
