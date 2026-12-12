import React, { useEffect, useRef, useState } from 'react';
import classnames from 'classnames';
import { CaretDown, Check } from '@/components/icons';
import styles from './index.module.scss';

type Props = Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  'value' | 'onChange'
> & {
  children?: React.ReactNode;
  id?: string;
  fullWidth?: boolean;
  value: string;
  onChange: (value: string) => void;
  options: {
    value: string;
    text: string;
  }[];
};

const Select: React.FC<Props> = ({
  children,
  id,
  fullWidth,
  value,
  onChange,
  options,
  disabled,
  placeholder = '请选择…',
  ...props
}) => {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const customClassName = classnames(
    styles.custom,
    fullWidth ? styles.full : '',
  );
  const selected = options.find((item) => (item.value ?? item.text) === value);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        rootRef.current?.contains(document.activeElement)
      ) {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  return (
    <div className={customClassName} ref={rootRef}>
      <button
        type="button"
        className={`${styles.trigger} ${open ? styles.open : ''}`}
        ref={trigger}
        id={id}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={props['aria-label']}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{selected?.text || placeholder}</span>
        <CaretDown size={15} aria-hidden="true" />
      </button>
      {open && !disabled && (
        <div className={styles.menu} role="listbox">
          {options.map((item) => {
            const itemValue = item.value ?? item.text;
            const isSelected = itemValue === value;
            return (
              <button
                type="button"
                role="option"
                aria-selected={isSelected}
                className={isSelected ? styles.selected : ''}
                key={`${itemValue}-${item.text}`}
                onClick={() => {
                  trigger.current?.focus();
                  onChange(itemValue);
                  setOpen(false);
                }}
              >
                <span>{item.text}</span>
                {isSelected && <Check size={15} weight="bold" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Select;
