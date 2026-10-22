import React from 'react';
import Link from 'next/link';
import styles from './index.module.scss';
import { HouseSimple, PenNib, User } from '@phosphor-icons/react';

type Props = {
  size?: number;
};

const MainNav: React.FC<Props> = ({ size = 18 }) => {
  return (
    <div className={styles.nav}>
      <ul>
        <li>
          <Link href="/">
            <HouseSimple size={size} />
          </Link>
        </li>
        <li>
          <Link href="/dock/publications">
            <PenNib size={size} />
          </Link>
        </li>
        <li>
          <Link href="/dashboard">
            <User size={size} />
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default MainNav;
