import React from 'react';
import classnames from 'classnames';
import styles from './index.module.scss';

type Props = {
  children?: React.ReactNode;
  href?: string;
  filled?: boolean;
  loading?: boolean;
  noBorder?: boolean;
  danger?: boolean;
  light?: boolean;
  type?: React.ButtonHTMLAttributes<HTMLButtonElement>['type'];
};

const Button: React.FC<Props> = ({
  children,
  href,
  filled,
  loading,
  noBorder,
  danger,
  light,
  type = 'button',
  ...props
}) => {
  const customClassName = classnames(
    styles.button,
    filled ? styles.filled : '',
    loading ? styles.loading : '',
    noBorder ? styles.noBorder : '',
    danger ? styles.danger : '',
    light ? styles.light : '',
  );
  return (
    <button className={customClassName} type={type} {...props}>
      {href ? (
        <a href={href} className={styles.link}>
          <div className={styles.box}>{children}</div>
        </a>
      ) : (
        <div className={styles.box}>{children}</div>
      )}
    </button>
  );
};

export default Button;
