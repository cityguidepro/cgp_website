import { communityModuleFor, communityModules, isCommunityEntryActive } from '@/utils/community-navigation';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useId, useRef, useState } from 'react';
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
}: {
  showMobileMenu?: boolean;
}) {
  const router = useRouter();
  const user = useAtomValue(userAtom);
  const { t } = useTranslation('common');
  const languageOptionsId = useId();
  const languageButton = useRef<HTMLButtonElement>(null);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [hasLogin, setHasLogin] = useState(Boolean(user?.id));

  useEffect(() => {
    setHasLogin(isLogin());
    setLanguageOpen(false);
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
    setLanguageOpen(false);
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

        <div
          className={`cgp-dropdown cgp-action-menu ${styles.menuWrap}`}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && languageOpen) {
              setLanguageOpen(false);
              languageButton.current?.focus();
            }
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setLanguageOpen(false);
          }}
        >
          <button
            type="button"
            className={styles.iconButton}
            ref={languageButton}
            aria-label={t('切换语言')}
            aria-expanded={languageOpen}
            aria-controls={languageOpen ? languageOptionsId : undefined}
            onClick={() => {
              setLanguageOpen((value) => !value);
              setUserOpen(false);
            }}
          >
            <Globe size={22} />
          </button>
          {languageOpen && (
            <div id={languageOptionsId} className={`cgp-dropdown-options ${styles.dropdown}`}>
              {languages.map((language) => (
                <button
                  type="button"
                  key={language.locale}
                  lang={language.locale === 'en' ? 'en' : language.locale === 'tc' ? 'zh-Hant' : 'zh-Hans'}
                  aria-pressed={router.locale === language.locale}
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

        {!hasLogin && (
          <Link className={styles.loginLink} href="/auth">
            {t('登录')} / {t('注册')}
          </Link>
        )}

        {hasLogin && (
          <div
            className={`cgp-dropdown cgp-action-menu ${styles.menuWrap}`}
            onMouseEnter={() => {
              setUserOpen(true);
              setLanguageOpen(false);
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
                setLanguageOpen(false);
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
