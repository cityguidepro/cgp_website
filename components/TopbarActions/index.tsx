import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useAtomValue } from 'jotai';
import { useTranslation } from 'next-i18next';
import { setCookie } from 'cookies-next';
import { CaretDown, Check, Globe, Plus } from '@phosphor-icons/react';
import { AVATAR_URL, I18N_NAME } from '@/utils/constant';
import { userAtom } from '@/utils/store';
import { handleLogout } from '@/utils/util';
import styles from './index.module.scss';
import ThemeToggle from '@/components/ThemeToggle';

export default function TopbarActions() {
  const router = useRouter();
  const user = useAtomValue(userAtom);
  const { t } = useTranslation('common');
  const [languageOpen, setLanguageOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  const switchLanguage = (locale: 'en' | 'cn' | 'tc') => {
    setLanguageOpen(false);
    setCookie(I18N_NAME, locale, { maxAge: 60 * 60 * 24 * 365, path: '/' });
    router.push(router.pathname, router.asPath, { locale });
  };

  const languages = [
    { locale: 'en' as const, label: 'English' },
    { locale: 'cn' as const, label: '简体中文' },
    { locale: 'tc' as const, label: '繁體中文' },
  ];

  return (
    <div className={styles.actions}>
      <Link href="/dock/publications/edit" className={styles.publish}>
        <Plus size={18} weight="bold" />
        {t('发布')}
      </Link>

      <ThemeToggle />

      <div className={styles.menuWrap}>
        <button
          type="button"
          className={styles.iconButton}
          aria-label="切换语言"
          aria-expanded={languageOpen}
          onClick={() => {
            setLanguageOpen((value) => !value);
            setUserOpen(false);
          }}
        >
          <Globe size={22} />
        </button>
        {languageOpen && (
          <div className={styles.dropdown}>
            {languages.map((language) => (
              <button
                type="button"
                key={language.locale}
                className={
                  router.locale === language.locale
                    ? styles.languageSelected
                    : ''
                }
                onClick={() => switchLanguage(language.locale)}
              >
                {language.label}
                {router.locale === language.locale && (
                  <Check size={15} weight="bold" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={styles.menuWrap}>
        <button
          type="button"
          className={styles.avatarButton}
          aria-label="用户菜单"
          aria-expanded={userOpen}
          onClick={() => {
            setUserOpen((value) => !value);
            setLanguageOpen(false);
          }}
        >
          <img src={user?.avatar || AVATAR_URL} alt="用户头像" />
          <CaretDown size={13} />
        </button>
        {userOpen && (
          <div className={`${styles.dropdown} ${styles.userMenu}`}>
            <Link href={`/${user?.domain || user?.nickname || 'vincent'}`}>
              {t('个人主页')}
            </Link>
            <Link href="/dashboard">{t('后台管理')}</Link>
            <Link href="/dock/settings/profile">{t('编辑个人资料')}</Link>
            <Link href="/dock/settings/account">{t('账号与密码')}</Link>
            <Link href="/dock/settings/help">{t('帮助中心')}</Link>
            <Link href="/" onClick={handleLogout}>
              {t('退出登录')}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
