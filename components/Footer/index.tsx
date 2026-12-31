import React from 'react';
import Link from 'next/link';
import classnames from 'classnames';
import { useRouter } from 'next/router';

import PageContent from '@/components/PageContent';
import FooterSiteinfo from '@/components/FooterSiteinfo';
import { communityModules } from '@/utils/community-navigation';
import styles from './index.module.css';
import { useTranslation } from 'next-i18next';

type Props = { showChannels?: boolean; showLandAcknowledgment?: boolean };

const Footer: React.FC<Props> = ({ showChannels = false, showLandAcknowledgment = false }) => {
  const router = useRouter();
  const { t } = useTranslation('common');
  const isIntro = router.pathname.startsWith('/introduction');
  const customClassName = classnames(styles.footer, isIntro ? 'intro' : '', {
    [styles.withChannels]: showChannels,
  });

  return (
    <footer className={customClassName}>
      <PageContent>
        {showLandAcknowledgment && (
          <p className={styles.landAcknowledgment}>{t('cityGuideProLandAcknowledgment')}</p>
        )}
        <div className={styles.content}>
          {!showChannels && (
            <div className={styles.info}><FooterSiteinfo /></div>
          )}

          {showChannels && Object.entries(communityModules).map(([id, { label, entries }]) => (
            <nav key={id} aria-label={t(label)} className={id === 'local' ? styles.localChannels : undefined}>
              <h2 className={styles.groupTitle}>{t(label)}</h2>
              <ul className={styles.links}>
                {entries.map(([href, name]) => (
                  <li key={href}><Link href={href}>{t(name)}</Link></li>
                ))}
              </ul>
            </nav>
          ))}

          <div className={showChannels ? styles.policy : styles.links}>
            {showChannels && <h2 className={styles.groupTitle}>{t('关于与政策')}</h2>}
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
            {!showChannels && <li><Link href="/docs">{t('文档中心')}</Link></li>}
            {showChannels && <li><Link href="/legal/content-guidelines">{t('内容发布规范')}</Link></li>}
            </ul>
          </div>

          {!showChannels && <ul className={styles.links}>
            <li><Link href="/legal/content-guidelines">{t('内容发布规范')}</Link></li>
            <li>
              <Link href="/news">{t('资讯')}</Link>
            </li>
          </ul>}
        </div>
        {showChannels && (
          <div className={styles.bottomInfo}><FooterSiteinfo showSocial={false} /></div>
        )}
      </PageContent>
    </footer>
  );
};

export default Footer;
