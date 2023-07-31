import React from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import styles from './settings.module.scss';
import { useTranslation } from 'next-i18next';
import { useAtomValue } from 'jotai';
import { userAtom } from '@/utils/store';
import Layout from '@/components/Dock/Layout';
import Pen from '@phosphor-icons/react/dist/icons/Pen';
import IdentificationBadge from '@phosphor-icons/react/dist/icons/IdentificationBadge';
import Lock from '@phosphor-icons/react/dist/icons/Lock';
import BookOpen from '@phosphor-icons/react/dist/icons/BookOpen';

type Props = {
  children?: React.ReactNode;
  size?: number;
};

const Settings: React.FC<Props> = ({ children, size = 24 }) => {
  const router = useRouter();
  const { t } = useTranslation('common');
  const userInfo = useAtomValue(userAtom);
  const Nav = [
    {
      link: '/dock/settings/profile',
      icon: <Pen size={size} />,
      needPro: false,
      name: t('基本信息'),
    },
    {
      link: '/dock/settings/profile/detail',
      icon: <IdentificationBadge size={size} />,
      needPro: true,
      name: t('详细信息'),
    },
    {
      link: '/dock/settings/account',
      icon: <Lock size={size} />,
      needPro: false,
      name: t('账号与密码'),
    },
    {
      link: '/dock/settings/help',
      icon: <BookOpen size={size} />,
      needPro: false,
      name: t('帮助中心'),
    },
  ];
  const showItem = (needPro: boolean) => {
    if (!needPro) {
      return true;
    }
    if (needPro && userInfo?.is_pro) {
      return true;
    }
    return true;
  };
  const isActive = (link: string): boolean => {
    return router.pathname.startsWith(link);
  };
  return (
    <Layout>
      <div className={styles.box}>
        <nav className={styles.nav}>
          <ul>
            {Nav.map(
              (item) =>
                showItem(item.needPro) && (
                  <li key={item.link}>
                    <Link
                      href={item.link}
                      className={isActive(item.link) ? styles.active : ''}
                    >
                      <span className={styles.icon}>{item.icon}</span>
                      {item.name}
                    </Link>
                  </li>
                ),
            )}
          </ul>
        </nav>

        <div className={styles.main}>{children}</div>
      </div>
    </Layout>
  );
};

export default Settings;
