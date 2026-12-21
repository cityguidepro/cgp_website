import React from 'react';
import classnames from 'classnames';
import { CgpSelect } from '@/shared/cgp/controls';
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
  return (
    <CgpSelect
      id={id}
      name={props.name}
      className={classnames(styles.custom, fullWidth && styles.full)}
      label={props['aria-label'] || placeholder}
      placeholder={placeholder}
      disabled={disabled}
      value={value}
      onChange={onChange}
      options={options.map(item => ({ value: item.value ?? item.text, label: item.text }))}
    />
  );
};

export default Select;
