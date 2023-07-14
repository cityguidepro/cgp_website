import React, { useState } from 'react';
import styles from './index.module.scss';
// import { IdentificationCard, CircleWavyCheck } from '@phosphor-icons/react';
import IdentificationCard from '@phosphor-icons/react/dist/icons/IdentificationCard';
import CircleWavyCheck from '@phosphor-icons/react/dist/icons/SealCheck';

type Props = {
  children?: React.ReactNode;
  icon: 'license' | 'cert';
  size?: number;
};

const AgentBasicInfo: React.FC<Props> = ({ children, size = 16, icon }) => {
  return (
    <span className={styles.badge}>
      {icon === 'license' && (
        <span className={styles.icon}>
          <IdentificationCard size={size} />
        </span>
      )}
      {icon === 'cert' && (
        <span className={styles.icon}>
          <CircleWavyCheck size={size} />
        </span>
      )}
      <span>{children}</span>
    </span>
  );
};

export default AgentBasicInfo;
