import React, { HtmlHTMLAttributes } from 'react';
import classnames from 'classnames';
import styles from './index.module.scss';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  children?: React.ReactNode;
  className?: string;
  href?: string;
  filled?: boolean;
  loading?: boolean;
  noBorder?: boolean;
  danger?: boolean;
  light?: boolean;
  bg?: string;
  color?: string;
  border?: string;
};

const Button: React.FC<Props> = ({
  children,
  className,
  href,
  filled,
  loading,
  noBorder,
  danger,
  light,
  bg,
  color,
  border,
  ...props
}) => {
  const customClassName = classnames(
    styles.button,
    className ? className : '',
    filled ? styles.filled : '',
    loading ? styles.loading : '',
    noBorder ? styles.noBorder : '',
    danger ? styles.danger : '',
    light ? styles.light : '',
  );
  const gotoLink = () => {
    if (!href) {
      return;
    }
    window.location.href = href;
  };
  return (
    <button
      {...props}
      className={customClassName}
      style={
        {
          '--button-color': color ? color : 'inherit',
          '--button-bg': bg ? bg : 'inherit',
          '--button-border': border ? border : 'inherit',
        } as React.CSSProperties
      }
    >
      {href ? (
        <div onClick={gotoLink} className={styles.link}>
          <div className={styles.box}>{children}</div>
        </div>
      ) : (
        <div className={styles.box}>{children}</div>
      )}
    </button>
  );
};

export default Button;
