import { CgpInput } from '@/shared/cgp/controls';
import React from 'react';
import styles from './index.module.scss';

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  children?: React.ReactNode;
  label?: string;
  value: string;
  onUpdate?: (text: string) => void;
};

const TextInput: React.FC<Props> = ({
  children,
  label,
  value,
  onUpdate,
  ...props
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.currentTarget;
    if (value !== undefined || value !== null) {
      onUpdate?.(value);
    }
  };
  if (label) {
    return (
      <label className={`cgp-input-group ${styles.box}`}>
        <span>{label}</span>
        <CgpInput
          className={styles.input}
          type="text"
          value={value}
          onChange={(e) => handleChange(e)}
          {...props}
        />
      </label>
    );
  }
  return (
    <CgpInput
      className={styles.input}
      type="text"
      value={value}
      onChange={handleChange}
      {...props}
    />
  );
};

export default TextInput;
