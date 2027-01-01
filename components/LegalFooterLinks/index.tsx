import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import styles from './index.module.scss';

export default function LegalFooterLinks() {
  const { t } = useTranslation('common');
  return <footer className={styles.footer}>
    <span>© 2026 CityGuidePro</span>
    <nav aria-label={t('政策与规则')}>
      <Link href="/platform">{t('平台介绍')}</Link>
      <Link href="/legal/privacy">{t('隐私政策')}</Link><Link href="/legal/terms">{t('用户协议')}</Link>
      <Link href="/legal/cookies">{t('Cookie/追踪说明')}</Link><Link href="/legal/content-guidelines">{t('内容发布规范')}</Link>
      <Link href="/design-system">CGP Design System</Link>
      <Link href="/docs">{t('文档中心')}</Link>
      <a href="https://admin.cityguidepro.ca/admin/collections/cgp-documents">{t('文档管理后台')}</a>
    </nav>
  </footer>;
}
