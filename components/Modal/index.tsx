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
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              fill="#000"
              viewBox="0 0 256 256"
            >
              <rect width="256" height="256" fill="none"></rect>
              <path d="M205.65674,194.34326a7.99984,7.99984,0,1,1-11.31348,11.31348L128,139.31348,61.65674,205.65674a7.99984,7.99984,0,0,1-11.31348-11.31348L116.68652,128,50.34326,61.65674A7.99984,7.99984,0,0,1,61.65674,50.34326L128,116.68652l66.34326-66.34326a7.99984,7.99984,0,0,1,11.31348,11.31348L139.31348,128Z"></path>
            </svg>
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
