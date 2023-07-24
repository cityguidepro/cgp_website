import React from 'react';
import styles from './index.module.scss';

type Props = {
  children?: React.ReactNode;
  nav?: React.ReactNode;
  body?: React.ReactNode;
};

const TabContainer: React.FC<Props> = ({ children, body, nav }) => {
  const handleClick = () => {};
  return (
    <div className={styles.box}>
      <div className={styles.header} onClick={handleClick}>
        {nav}
      </div>

      <div className={styles.body}>{body}</div>
    </div>
  );
};

export default TabContainer;
