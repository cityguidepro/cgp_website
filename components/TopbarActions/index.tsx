import { communityModuleFor, communityModules, isCommunityEntryActive } from '@/utils/community-navigation';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react';
import { useAtomValue } from 'jotai';
import { useTranslation } from 'next-i18next';
import { setCookie } from 'cookies-next';
import { CaretDown, Check, Globe, List, X } from '@/components/icons';
import { AVATAR_URL, I18N_NAME } from '@/utils/constant';
import { userAtom } from '@/utils/store';
import { handleLogout, isLogin } from '@/utils/util';
import styles from './index.module.scss';
import ThemeToggle from '@/components/ThemeToggle';
import { toolSlugs } from '@/components/TradeTools/catalog';
import simplifiedTools from '@/public/locales/cn/tools.json';
import traditionalTools from '@/public/locales/tc/tools.json';
import englishTools from '@/public/locales/en/tools.json';

const toolTranslations = { cn: simplifiedTools, tc: traditionalTools, en: englishTools };

export default function TopbarActions({
  showMobileMenu = true,
  showLogin = true,
}: {
  showMobileMenu?: boolean;
  showLogin?: boolean;
}) {
  const router = useRouter();
  const user = useAtomValue(userAtom);
  const { t } = useTranslation('common');
  const [userOpen, setUserOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [hasLogin, setHasLogin] = useState(Boolean(user?.id));

  useEffect(() => {
    setHasLogin(isLogin());
    setUserOpen(false);
    setMobileNavOpen(false);
  }, [router.asPath]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileNavOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = '';
    };
  }, [mobileNavOpen]);

  const switchLanguage = (locale: 'en' | 'cn' | 'tc') => {
    setCookie(I18N_NAME, locale, { maxAge: 60 * 60 * 24 * 365, path: '/' });
    void router.push(router.asPath, undefined, { locale });
  };

  const currentModule = communityModuleFor(router.pathname);
  const mobileLinks = communityModules[currentModule].entries;
  const toolCopy = router.locale === 'tc' || router.locale === 'en'
    ? toolTranslations[router.locale]
    : toolTranslations.cn;
  const languages = [
    { locale: 'en' as const, label: 'English' },
    { locale: 'cn' as const, label: '简体中文' },
    { locale: 'tc' as const, label: '繁體中文' },
  ];

  return (
    <>
      {mobileNavOpen && (
        <div className={styles.mobileNavLayer}>
          <button
            type="button"
            className={styles.mobileNavBackdrop}
            aria-label={t('关闭菜单')}
            onClick={() => setMobileNavOpen(false)}
          />
          <nav id="community-mobile-nav" className={styles.mobileNav} aria-label={t('移动端导航')}>
            {mobileLinks.map(([href, label]) => {
              const isTools = href === '/tools';
              const link = (
                <Link key={href} href={href} onClick={() => setMobileNavOpen(false)}
                  aria-current={(isTools || href === '/demands'
                    ? router.pathname === href
                    : isCommunityEntryActive(router.pathname, href))
                    ? 'page' : undefined}>
                  {t(label)}
                </Link>
              );
              if (!isTools) return link;
              return (
                <div key={href} className={styles.mobileToolGroup}>
                  {link}
                  <ul className={styles.mobileToolLinks} aria-label={t(label)}>
                    {toolSlugs.map((slug) => (
                      <li key={slug}>
                        <Link href={`/tools/${slug}`} onClick={() => setMobileNavOpen(false)}
                          aria-current={router.pathname === '/tools/[slug]' && router.query.slug === slug
                            ? 'page' : undefined}>
                          {toolCopy.items[slug].title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            {currentModule === 'commerce' && (
              <Link href="/demands/create" onClick={() => setMobileNavOpen(false)}
                aria-current={router.pathname === '/demands/create' ? 'page' : undefined}>
                {t('创建帖子')}
              </Link>
            )}
            {hasLogin && (
              <div className={styles.mobileAccountNav}>
                <Link href="/dock/notifications">{t('通知')}</Link>
                <Link href="/dock/settings/profile">{t('设置')}</Link>
                <Link href={`/${user?.domain || user?.nickname || 'vincent'}`}>
                  {t('个人主页')}
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}

      <div className={styles.actions}>
        <ThemeToggle className={styles.themeToggle} />

        <Listbox as="div" className="cgp-dropdown"
          value={languages.find(({ locale }) => locale === router.locale)?.locale ?? 'cn'}
          onChange={switchLanguage}>
          <ListboxButton className={styles.iconButton} aria-label={t('切换语言')} onClick={() => setUserOpen(false)}>
            <Globe size={22} aria-hidden="true" />
          </ListboxButton>
          <ListboxOptions className={`cgp-dropdown-options ${styles.languageOptions}`} aria-label={t('切换语言')}>
            {languages.map(({ locale, label }) => (
              <ListboxOption key={locale} value={locale} className="cgp-dropdown-option"
                lang={locale === 'en' ? 'en' : locale === 'tc' ? 'zh-Hant' : 'zh-Hans'}>
                <span>{label}</span>
                <Check className="cgp-dropdown-check" size={15} weight="bold" aria-hidden="true" />
              </ListboxOption>
            ))}
          </ListboxOptions>
        </Listbox>

        {!hasLogin && showLogin && (
          <Link className="cgp-button" data-size="sm" data-variant="plain" href="/auth">
            {t('登录')} / {t('注册')}
          </Link>
        )}

        {hasLogin && (
          <div
            className={`cgp-dropdown cgp-action-menu ${styles.menuWrap}`}
            onMouseEnter={() => {
              setUserOpen(true);
            }}
            onMouseLeave={() => setUserOpen(false)}
          >
            <button
              type="button"
              className={styles.avatarButton}
              aria-label={t('用户菜单')}
              aria-expanded={userOpen}
              onClick={() => {
                setUserOpen((value) => !value);
              }}
            >
              <img src={user?.avatar || AVATAR_URL} alt={t('用户头像')} />
              <CaretDown size={13} />
            </button>
            {userOpen && (
              <div className={`cgp-dropdown-options ${styles.dropdown} ${styles.userMenu}`}>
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
        )}
        {showMobileMenu && (
          <button
            type="button"
            className={styles.mobileMenuButton}
            aria-label={t(mobileNavOpen ? '关闭菜单' : '打开菜单')}
            aria-expanded={mobileNavOpen}
            aria-controls={mobileNavOpen ? "community-mobile-nav" : undefined}
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            {mobileNavOpen ? <X size={24} /> : <List size={24} />}
          </button>
        )}
      </div>
    </>
  );
}
