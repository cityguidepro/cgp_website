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
import Globe from '@phosphor-icons/react/dist/icons/Globe';
import Plus from '@phosphor-icons/react/dist/icons/Plus';
import { useTranslation } from 'next-i18next';
import { isLogin, handleLogout } from '@util';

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
    dark ? styles.dark : '',
    tall ? styles.tall : '',
  );

  const navs = [
    { text: t('地产频道'), href: '/real-estate' },
    { text: t('本地服务'), href: '/local-service' },
    { text: t('移民'), href: '/immigrate' },
    { text: t('报税'), href: '/taxes' },
    { text: t('新闻咨询'), href: '/news' },
  ];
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
    return () => {
      handleOpenNavMobile(value);
      if (openNavMobile) {
        document.body.classList.add('noscroll');
      } else {
        document.body.classList.remove('noscroll');
      }
    };
  }
  const switchLang = (name: string) => {
    router.push(router.pathname, router.asPath, { locale: name });
  };
  const handleAvatarError = () => {};
  useEffect(() => {
    setHasLogin(isLogin());
  }, []);
  return (
    <div className={customClassName}>
      <PageContent>
        <header className={styles.header}>
          <Link href="/">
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
                <Button type="button" filled href="/dock/publications/">
                  <Plus />
                  {t('发布')}
                </Button>
              </div>
            )}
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
          </div>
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
