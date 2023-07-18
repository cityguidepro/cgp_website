import React, { HtmlHTMLAttributes } from 'react';
import classnames from 'classnames';
import styles from './index.module.scss';

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  children?: React.ReactNode;
  label?: string;
  value: string;
  onUpdate: (text: string) => void;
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
      onUpdate(value);
    }
  };
  if (label) {
    return (
      <div className={styles.box}>
        <span>{label}</span>
        <input
          className={styles.input}
          type="text"
          defaultValue={value}
          onChange={(e) => handleChange(e)}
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
