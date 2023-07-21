import React from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import InstagramLogo from '@phosphor-icons/react/dist/icons/InstagramLogo';
import TwitterLogo from '@phosphor-icons/react/dist/icons/TwitterLogo';
import FacebookLogo from '@phosphor-icons/react/dist/icons/FacebookLogo';
import styles from './index.module.css';
import { useTranslation } from 'next-i18next';

type Props = {};

const FooterSiteInfo: React.FC<Props> = ({}) => {
  const { t } = useTranslation('common');

  return (
    <div>
      <Logo size={40} />
      <p className={styles.copyright}>© 2021 cityguidepro, inc.</p>
      <ul className={styles.social}>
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
      </ul>
    </div>
  );
};

export default FooterSiteInfo;
