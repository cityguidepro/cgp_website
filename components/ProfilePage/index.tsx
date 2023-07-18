import React, { useState, useEffect } from 'react';
import classnames from 'classnames';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { md5 } from 'hash-wasm';
import styles from './index.module.scss';
import PageContent from '@/components/PageContent';
import { useAtomValue } from 'jotai';
import Ads from '@/components/Ads';
import Home from '@/components/Home';
import About from '@/components/About';
import Fav from '@/components/Fav';
import Activity from '@/components/Activity';
import Button from '@/components/Button';
import { useTranslation } from 'next-i18next';
import { user } from '@api';
import { saveLoginToken } from '@util';
import { userAtom } from '@/utils/store';
import { AVATAR_URL } from '@/utils/constant';

type Props = {
  children?: React.ReactNode;
  expand?: boolean;
};

type TTab = '#home' | '#activity' | '#fav' | '#about';

const tabList: { name: string; link: TTab }[] = [
  {
    name: '首页',
    link: '#home',
  },
  {
    name: '动态',
    link: '#activity',
  },
  {
    name: '收藏',
    link: '#fav',
  },
  {
    name: '关于',
    link: '#about',
  },
];

const ProfilePage: React.FC<Props> = ({ children, expand }) => {
  const { t } = useTranslation('common');
  const [tab, setTab] = useState<TTab>('#home');
  const userInfo = useAtomValue(userAtom);
  const router = useRouter();
  // const customClassName = classnames(
  //   styles.wrapper,
  //   expand ? styles.expand : '',
  // );
  useEffect(() => {
    console.log(71, 'userInfo: ', userInfo);
  }, []);
  if (!userInfo) {
    return null;
  }
  return (
    <PageContent>
      <div className={styles.wrapper}>
        <div className={styles.main}>
          <div className={styles.banner}></div>

          <div className={styles.profile}>
            <div className={styles.avatar}>
              <Image
                alt="avatar"
                width={72}
                height={72}
                src={userInfo.avatar || AVATAR_URL}
              />
            </div>

            <header>
              <p className={styles.username}>{userInfo.nickname}</p>
              <ul className={styles.relation}>
                <li>
                  <strong>0</strong>
                  {t('关注我的')}
                </li>
                <li>
                  <strong>0</strong>
                  {t('我关注的')}
                </li>
              </ul>
            </header>

            <div className={styles.actions}>
              <Button href="/dock/settings/profile">{t('编辑个人资料')}</Button>
            </div>

            <hr />

            <nav className={styles.nav}>
              <ul>
                {tabList.map((item) => (
                  <li key={item.name}>
                    <a
                      href={item.link}
                      onClick={() => setTab(item.link)}
                      className={tab === item.link ? styles.active : ''}
                    >
                      {t(item.name)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className={styles.page}>
            {tab === '#home' && <Home introduction={userInfo.introduction} />}
            {tab === '#activity' && <Activity />}
            {tab === '#fav' && <Fav />}
            {tab === '#about' && <About introduction={userInfo.introduction} />}
          </div>
        </div>

        <div className={styles.aside}>
          <Ads />
        </div>
      </div>
    </PageContent>
  );
};

export default ProfilePage;
