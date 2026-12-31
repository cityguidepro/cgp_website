import React from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import {
  FacebookLogo,
  InstagramLogo,
  TwitterLogo,
} from '@phosphor-icons/react';
import styles from './index.module.css';

type Props = { showSocial?: boolean };

const FooterSiteInfo: React.FC<Props> = ({ showSocial = true }) => {

  return (
    <div>
      <Logo size={40} />
      <p className={styles.copyright}>© {showSocial ? '2021 cityguidepro, inc.' : `${new Date().getFullYear()} CityGuidePro`}</p>
      {showSocial && <ul className={styles.social}>
        <li>
          <Link title="Instagram" href="/">
            <InstagramLogo size={24} />
          </Link>
        </li>
        <li>
          <Link title="Twitter" href="/">
            <TwitterLogo size={24} />
          </Link>
        </li>
        <li>
          <Link title="Facebook" href="/">
            <FacebookLogo size={24} />
          </Link>
        </li>
      </ul>}
    </div>
  );
};

export default FooterSiteInfo;
