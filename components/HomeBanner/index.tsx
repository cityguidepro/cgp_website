import React from 'react';
import classnames from 'classnames';
import styles from './index.module.css';

type Props = {
  flip?: boolean;
  cover?: React.ReactNode;
  content?: React.ReactNode;
};

const HomeBanner: React.FC<Props> = ({ cover, content, flip = false }) => {
  const customClassName = classnames(styles.banner, flip ? styles.flip : '');
  return (
    <div className={customClassName}>
      {cover ? <figure className={styles.figure}>{cover}</figure> : null}
      {content ? <article className={styles.article}>{content}</article> : null}
    </div>
  );
};

export default HomeBanner;
