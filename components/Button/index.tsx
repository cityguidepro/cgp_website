import { Button as StandardButton } from '@/shared/cgp/Button';
import React from 'react';
import Link from 'next/link';
import classnames from 'classnames';
import styles from './index.module.scss';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  children?: React.ReactNode;
  className?: string;
  href?: string;
  target?: React.HTMLAttributeAnchorTarget;
  rel?: string;
  download?: boolean | string;
  filled?: boolean;
  loading?: boolean;
  noBorder?: boolean;
  danger?: boolean;
  light?: boolean;
  bg?: string;
  color?: string;
  border?: string;
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  inlineAction?: boolean;
};

const Button: React.FC<Props> = ({
  children,
  className,
  href,
  target,
  rel,
  download,
  filled,
  loading,
  noBorder,
  danger,
  light,
  bg,
  color,
  border,
  size = 'medium',
  inlineAction,
  fullWidth,
  ...props
}) => {
  const customClassName = classnames(
    inlineAction ? styles.inlineAction : styles.button,
    className ? className : '',
    filled ? styles.filled : '',
    loading ? styles.loading : '',
    noBorder ? styles.noBorder : '',
    danger ? styles.danger : '',
    light ? styles.light : '',
    styles[size],
    fullWidth ? styles.fullWidth : '',
  );
  const style = {
    '--button-color': color || undefined,
    '--button-bg': bg || undefined,
    '--button-border': border || undefined,
  } as React.CSSProperties;
  const content = inlineAction ? children : <span className={styles.box}>{loading && <span className={styles.spinner} aria-hidden="true" />}{children}</span>;
  if (href) return <Link href={href} target={target} rel={rel} download={download} className={customClassName} style={style}>{content}</Link>;
  if (filled && !inlineAction && !danger && !light && !bg && !color && !border) {
    const native = { ...props, type: props.type ?? 'submit', disabled: props.disabled || loading };
    return <StandardButton {...native} aria-busy={loading || undefined}
      className={customClassName} size={size === 'small' ? 'sm' : size === 'large' ? 'lg' : 'md'}>
      {loading && <span className={styles.spinner} aria-hidden="true" />}{children}
    </StandardButton>;
  }
  return <button {...props} disabled={props.disabled || loading} aria-busy={loading || undefined} className={customClassName} style={style}>{content}</button>;
};

export default Button;
