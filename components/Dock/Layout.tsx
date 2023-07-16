import React from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import styles from './layout.module.scss';
import { useTranslation } from 'next-i18next';
import Main from '@/components/Layouts/Main';
import PenNib from '@phosphor-icons/react/dist/icons/PenNib';
import Bell from '@phosphor-icons/react/dist/icons/Bell';
import Gear from '@phosphor-icons/react/dist/icons/Gear';

type Props = {
  children?: React.ReactNode;
  size?: number;
};

const Dock: React.FC<Props> = ({ children, size = 24 }) => {
  const router = useRouter();

  const Nav = [
    {
      link: '/dock/publications',
      icon: <PenNib size={size} />,
    },
    {
      link: '/dock/notifications',
      icon: <Bell size={size} />,
    },
    {
      link: '/dock/settings',
      icon: <Gear size={size} />,
    },
  ];

  const isActive = (link: string): boolean => {
    return router.pathname.startsWith(link);
  };

  return (
    <Main>
      <div className={styles.box}>
        <nav className={styles.nav}>
          <ul>
            {Nav.map((item) => (
              <li key={item.link}>
                <Link
                  href={item.link}
                  className={isActive(item.link) ? styles.active : ''}
                >
                  {item.icon}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.main}>{children}</div>
      </div>
    </Main>
  );
};

export default Dock;
