import React from 'react';
import styles from './index.module.scss';
import { useTranslation } from 'next-i18next';

type Props = {
  introduction: string;
};

const About: React.FC<Props> = ({ introduction }) => {
  const { t } = useTranslation('common');
  return (
    <div className={styles.about}>
      <h2 className={styles.h2}>{t('简介')}</h2>
      <p>{introduction}</p>
    </div>
  );
};

export default About;
