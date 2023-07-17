import React from 'react';
import styles from './index.module.scss';

type Props = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  children?: React.ReactNode;
  value: string;
  onChange?: (text: string) => void;
};

const TextArea: React.FC<Props> = ({ children, value, onChange, ...props }) => {
  const handleChange = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const { value } = e.currentTarget;
    onChange?.(value);
  };
  return (
    <textarea
      className={styles.textarea}
      defaultValue={value}
      onChange={handleChange}
      {...props}
    />
  );
};

export default TextArea;
