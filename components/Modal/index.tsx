import { X } from '@keyline-icons/react';
import React, { useState } from 'react';
import styles from './index.module.scss';

type Props = {
  children?: React.ReactNode;
  title?: React.ReactNode;
  display?: boolean;
  pending?: boolean;
};

const AgentBasicInfo: React.FC<Props> = ({
  children,
  title,
  display,
  pending = false,
}) => {
  const handleClose = () => {
    console.log('handleClose');
  };
  if (!display) {
    return null;
  }
  return (
    <div className={styles.modal} hidden>
      <div className={styles.body}>
        <header>
          {title}
          <button className={styles.close} onClick={handleClose}>
            <X size={14} aria-hidden="true" />
          </button>
        </header>

        <div className={styles.content}>{children}</div>

        {pending && <div className={styles.pending}>Waiting...</div>}
      </div>
      <div
        className={styles.overlay}
        onClick={() => pending || handleClose()}
      ></div>
    </div>
  );
};

export default AgentBasicInfo;
