import topbarStyles from '@/components/TopbarActions/surface.module.scss';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { NextRouter } from 'next/router';
import classnames from 'classnames';
import { useAtomValue } from 'jotai';
import { userAtom } from '@/utils/store';
import { useRouter } from 'next/router';
import PageContent from '@/components/PageContent';
import Logo from '@/components/Logo';
import NavLink from '@/components/NavLink';
import Button from '@/components/Button';
import Popover from '@/components/Popover';
import {
  AVATAR_URL,
  DARK_HEADER_PAGE,
  TALL_HEADER_PAGE,
} from '@/utils/constant';
import styles from './index.module.scss';
import { CaretRight, Globe, List, Plus, X } from '@/components/icons';
import { useTranslation } from 'next-i18next';
import { isLogin, handleLogout } from '@util';
import { setCookie } from 'cookies-next';
import { I18N_NAME } from '@/utils/constant';
import ThemeToggle from '@/components/ThemeToggle';

type Props = {
  children?: React.ReactNode;
  title?: React.ReactNode;
  wrapClass?: string;
  footer?: React.ReactNode;
};

const Header: React.FC<Props> = ({}) => {
  const router = useRouter();
  const userInfo = useAtomValue(userAtom);
  const [hasLogin, setHasLogin] = useState(false);
  const [popoverLang, togglePopoverLang] = useState(false);
  const [popoverUser, togglePopoverUser] = useState(false);
  const [openNavMobile, handleOpenNavMobile] = useState(false);
  const { t } = useTranslation('common');
  const dark = checkDark(router);
  const tall = checkTall(router);
  const color = dark ? '#fff' : '#68737d';
  const customClassName = classnames(
    styles.headerWrap,
    topbarStyles.surface,
    dark ? styles.dark : '',
    tall ? styles.tall : '',
  );

  const navs: { text: string; href: string }[] = [];
  function checkDark(router: NextRouter) {
    const { query } = router;
    /*
    if (query && query.user) {
      return true;
    }
    */
    const { pathname } = router;
    /*
    for (let i = 0; i < DARK_LIST.length; ++i) {
      if (pathname.startsWith(DARK_LIST[i])) return true;
    }
    */
    if (DARK_HEADER_PAGE.includes(pathname)) {
      return true;
    }
  }
  function checkTall(router: NextRouter) {
    const { query } = router;
    /*
    if (query && query.user) {
      return true;
    }
    */
    const { pathname } = router;
    /*
    for (let i = 0; i < TALL_LIST.length; ++i) {
      if (pathname.startsWith(TALL_LIST[i])) return true;
    }
    */
    if (TALL_HEADER_PAGE.includes(pathname)) {
      return true;
    }
  }

  function toggleNav(value: boolean) {
    return () => handleOpenNavMobile(value);
  }
  const switchLang = (name: string) => {
    setCookie(I18N_NAME, name, { maxAge: 60 * 60 * 24 * 365, path: '/' });
    router.push(router.pathname, router.asPath, { locale: name });
  };
  const handleAvatarError = () => {};
  useEffect(() => {
    setHasLogin(isLogin());
  }, []);
  useEffect(() => {
    document.body.classList.toggle('noscroll', openNavMobile);
    return () => document.body.classList.remove('noscroll');
  }, [openNavMobile]);
  useEffect(() => {
    const closeMenu = () => handleOpenNavMobile(false);
    router.events.on('routeChangeStart', closeMenu);
    return () => router.events.off('routeChangeStart', closeMenu);
  }, [router.events]);
  return (
    <div className={customClassName}>
      <PageContent>
        <header className={styles.header}>
          <Link href={hasLogin ? '/explore' : '/'}>
            <Logo size={30} withTitle={true} color={color} />
          </Link>
          <ul className={styles.nav}>
            {navs.map((nav) => (
              <li key={nav.text}>
                <NavLink href={nav.href}>{nav.text}</NavLink>
              </li>
            ))}
          </ul>
          <div className={styles.settings}>
            {hasLogin && (
              <div className={styles.settings}>
                <Button type="button" filled href="/dock/publications/edit">
                  <Plus />
                  {t('发布')}
                </Button>
              </div>
            )}
            <ThemeToggle className={dark ? styles.themeOnDarkHeader : ''} />
            <div className={styles.language}>
              <button
                className={styles.button}
                title="Language"
                onClick={() => {
                  togglePopoverLang(!popoverLang);
                }}
              >
                <Globe size={24} color={color} />
              </button>
              <Popover
                display={popoverLang}
                onChange={(value) => {
                  togglePopoverLang(value);
                }}
              >
                <div className={styles.dropdown}>
                  <ul>
                    <li>
                      <a onClick={() => switchLang('en')}>English</a>
                    </li>
                    <li>
                      <a onClick={() => switchLang('cn')}>简体中文</a>
                    </li>
                    <li>
                      <a onClick={() => switchLang('tc')}>繁体中文</a>
                    </li>
                  </ul>
                </div>
              </Popover>
            </div>
            {hasLogin ? (
              <div className={styles.loginedWrapper}>
                <span
                  className={classnames([styles.logined, styles.avatar])}
                  onClick={() => togglePopoverUser(!popoverUser)}
                >
                  <img
                    alt="avatar"
                    width={26}
                    height={26}
                    src={userInfo?.avatar || AVATAR_URL}
                    onError={handleAvatarError}
                  />
                </span>
                <Popover
                  display={popoverUser}
                  onChange={(value) => {
                    togglePopoverUser(value);
                  }}
                >
                  <div className={styles.dropdown}>
                    <ul>
                      <li>
                        <Link
                          href={`/${userInfo?.domain || userInfo?.nickname}`}
                        >
                          {t('个人主页')}
                        </Link>
                      </li>
                      <li>
                        <Link href="/dashboard">{t('后台管理')}</Link>
                      </li>
                      <li>
                        <Link href="/dock/settings/profile">
                          {t('编辑个人资料')}
                        </Link>
                      </li>
                      <li>
                        <Link href="/dock/settings/account">
                          {t('账号与密码')}
                        </Link>
                      </li>
                      <li>
                        <Link href="/dock/settings/help">{t('帮助中心')}</Link>
                      </li>
                      <li>
                        <Link href="/" onClick={handleLogout}>
                          {t('退出登录')}
                        </Link>
                      </li>
                    </ul>
                  </div>
                </Popover>
              </div>
            ) : (
              <div className={styles.login}>
                <Link href="/auth">{t('登录')}</Link>
              </div>
            )}
            <div className={styles.menu}>
              <button
                type="button"
                className={classnames(styles.menuButton, {
                  [styles.cross]: openNavMobile,
                })}
                aria-label={openNavMobile ? t('关闭菜单') : t('打开菜单')}
                aria-expanded={openNavMobile}
                onClick={toggleNav(!openNavMobile)}
              >
                {openNavMobile ? (
                  <X size={24} color={color} />
                ) : (
                  <List size={24} color={color} />
                )}
              </button>
            </div>
          </div>
          {openNavMobile && (
            <>
              <nav className={styles.navMobile} aria-label={t('移动端导航')}>
                <ul>
                  <li>
                    <Link href="/">
                      {t('首页')} <CaretRight size={16} />
                    </Link>
                  </li>
                  {navs.map((nav) => (
                    <li key={nav.href}>
                      <Link href={nav.href}>
                        {nav.text} <CaretRight size={16} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <button
                type="button"
                className={styles.overlay}
                aria-label={t('关闭菜单')}
                onClick={toggleNav(false)}
              />
            </>
          )}
          {/*
          <div class="settings">
            {#if isLogined}
              <div class="logined-wrapper">
                <span class="logined avatar" on:click={togglePopover}>
                  <!--<IconUser color="#fff" size={24} weight="bold" />-->
                  <img src={$UserInfo.avatar || ''} on:error={handleAvatarError} />
                </span>
                <Popover bind:display={popover} on:open={handlepopoverOpen}>
                  <div class="dropdown">
                    <ul>
                      <li><a href={`/${$UserInfo.domain || $UserInfo.nickname}`}>{T`个人主页`}</a></li>
                      <li><a href="/dashboard">{T`后台管理`}</a></li>
                      <li><a href="/dock/settings/profile">{T`编辑个人资料`}</a></li>
                      <li><a href="/dock/settings/account">{T`账号与密码`}</a></li>
                      <li><a href="/dock/settings/help">{T`帮助中心`}</a></li>
                      <li><a href="/" on:click|preventDefault={handleExit}>{T`退出登录`}</a></li>
                    </ul>
                  </div>
                </Popover>
              </div>
            {:else}
              <div class="login">
                <a href="/auth" use:hideMenu>{T`登录`}</a>
              </div>
            {/if}

            <div class="menu">
              <button class:cross={openNavMobile} reset on:click={toggleNav(!openNavMobile)}>
                {#if openNavMobile}
                  <IconX size={24} {color} />
                {:else}
                  <IconList size={24} {color} />
                {/if}
              </button>
              {#if openNavMobile}
                <div class="nav-mobile">
                  <ul>
                    <li><a href="/" use:hideMenu>{T`首页`} <IconArrowRight size={16} /></a></li>
                    {#each navs as nav}
                      <li><a href={nav.href} use:hideMenu>{nav.text} <IconArrowRight size={16} /></a></li>
                    {/each}
                  </ul>
                  <div class="site-info">
                    <PageFooterSiteinfo />
                  </div>
                </div>
                <div class="overlay"></div>
              {/if}
            </div>
          </div> */}
        </header>
      </PageContent>
    </div>
  );
};

export default Header;
