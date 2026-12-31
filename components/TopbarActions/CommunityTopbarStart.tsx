import Link from 'next/link';
import Logo from '@/components/Logo';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { communityModuleFor, communityModules } from '@/utils/community-navigation';
import styles from './index.module.scss';

export default function CommunityTopbarStart({
  activeModule,
  showModules = true,
}: {
  activeModule?: keyof typeof communityModules;
  showModules?: boolean;
} = {}) {
  const { pathname } = useRouter();
  const { t } = useTranslation('common');
  const active = activeModule ?? communityModuleFor(pathname);

  return (
    <div className={styles.topbarStart}>
      <Link href="/explore" className={styles.brand}>
        <Logo size={30} withTitle color="#173c3d" />
      </Link>
      {showModules && <nav className={styles.communityModules} aria-label={t('网站模块')}>
        {(['local', 'commerce'] as const).map((id) => (
          <Link
            key={id}
            href={communityModules[id].entries[0][0]}
            aria-current={id === active ? 'true' : undefined}
          >
            {t(communityModules[id].label)}
          </Link>
        ))}
      </nav>}
    </div>
  );
}
