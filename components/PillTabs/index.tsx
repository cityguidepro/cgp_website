import Link from 'next/link';
import React from 'react';
import styles from './index.module.scss';

export function PillTabs({
  children,
  label,
  variant,
}: {
  children: React.ReactNode;
  label: string;
  variant?: 'underline';
}) {
  return (
    <div className={variant === 'underline' ? styles.underline : styles.tabs} role="tablist" aria-label={label}>
      {children}
    </div>
  );
}

type PillTabProps = {
  active: boolean;
  children: React.ReactNode;
  href?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  variant?: 'solid' | 'soft';
};

export function PillTab({
  active,
  children,
  href,
  icon,
  onClick,
  variant = 'solid',
}: PillTabProps) {
  const content = (
    <>
      {icon}
      <span>{children}</span>
    </>
  );
  const commonProps = {
    className: `${styles.tab} ${
      active ? (variant === 'soft' ? styles.softActive : styles.active) : ''
    }`,
    role: 'tab',
    'aria-selected': active,
  } as const;

  if (href) {
    return (
      <Link {...commonProps} href={href} onClick={onClick}>
        {content}
      </Link>
    );
  }

  return (
    <button {...commonProps} type="button" onClick={onClick}>
      {content}
    </button>
  );
}
