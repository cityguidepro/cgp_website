import React, { HtmlHTMLAttributes } from 'react';
import classnames from 'classnames';
import styles from './index.module.scss';

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  children?: React.ReactNode;
  label?: string;
  value: string;
  onChange?: (text: string) => void;
};

const TextInput: React.FC<Props> = ({
  children,
  label,
  value,
  onChange,
  ...props
}) => {
  const handleChange = (e: React.FormEvent<HTMLInputElement>) => {
    const { value } = e.currentTarget;
    onChange?.(value);
  };
  if (label) {
    return (
      <div className={styles.box}>
        <span>{label}</span>
        <input
          className={styles.input}
          type="text"
          defaultValue={value}
          onChange={handleChange}
          {...props}
        />
      </div>
    );
  }
  return (
    <input
      className={styles.input}
      type="text"
      defaultValue={value}
      onChange={handleChange}
      {...props}
    />
  );
};

export default TextInput;
