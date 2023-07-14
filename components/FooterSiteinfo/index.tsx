import React from 'react';
import Logo from '@/components/Logo';
// import {
//   InstagramLogo,
//   TwitterLogo,
//   FacebookLogo,
// } from '@phosphor-icons/react';
import InstagramLogo from '@phosphor-icons/react/dist/icons/InstagramLogo';
import TwitterLogo from '@phosphor-icons/react/dist/icons/TwitterLogo';
import FacebookLogo from '@phosphor-icons/react/dist/icons/FacebookLogo';
import styles from './index.module.css';
import { useTranslation } from 'next-i18next';

type Props = {};

const Header: React.FC<Props> = ({}) => {
  const { t } = useTranslation('common');

  return (
    <div>
      <Logo size={40} />
      <p className={styles.copyright}>© 2021 cityguidepro, inc.</p>
      <ul className={styles.social}>
        <li>
          <a title="Instagram" href="/">
            <InstagramLogo size={24} />
          </a>
        </li>
        <li>
          <a title="Twitter" href="/">
            <TwitterLogo size={24} />
          </a>
        </li>
        <li>
          <a title="Facebook" href="/">
            <FacebookLogo size={24} />
          </a>
        </li>
      </ul>
    </div>
  );
};

export default Header;
