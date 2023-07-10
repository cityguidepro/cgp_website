import React, { useEffect, useState } from 'react';
import styles from './index.module.css';

type Props = {
  children?: React.ReactNode;
  display?: boolean;
  onChange: (value: boolean) => void;
};

const Popover: React.FC<Props> = ({ children, display = false, onChange }) => {
  const [visible, setVisible] = useState(false);
  const checkDisplay = (value: boolean) => {
    setVisible(value);
    if (value) {
      open();
    } else {
      close();
    }
  };

  const bindEvent = (e: any) => {
    console.log(91, 'bindEvent');
    let closeMe = false;
    if (e.key === 'Escape') {
      closeMe = true;
    }
    if (e.target.closest('a')) {
      if (e.key === undefined) {
        closeMe = true;
      }
    }
    if (e.target.closest('button')) {
      if (e.key === undefined) {
        closeMe = true;
      }
    }
    if (closeMe) {
      close();
    }
  };
  const close = () => {
    onChange(false);
  };

  const open = () => {
    setTimeout(() => {
      document.addEventListener('click', bindEvent);
      document.addEventListener('keyup', bindEvent);
      window.addEventListener('resize', close);
    });
  };

  useEffect(() => {
    checkDisplay(display);
    return () => {
      document.removeEventListener('click', bindEvent);
      document.removeEventListener('keyup', bindEvent);
      window.removeEventListener('resize', close);
    };
  }, [display]);
  return (
    <div style={{ display: visible ? 'block' : 'none' }}>
      <div className={styles.box} data-container="popover-container">
        {children}
      </div>
      <div className={styles.overlay} onClick={close}></div>
    </div>
  );
};

export default Popover;
