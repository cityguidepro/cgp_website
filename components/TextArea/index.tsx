import React from 'react';
import styles from './index.module.scss';

type Props = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  children?: React.ReactNode;
  value: string;
  onUpdate: (text: string) => void;
};

const TextArea: React.FC<Props> = ({ children, value, onUpdate, ...props }) => {
  const handleChange = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const { value } = e.currentTarget;
    onUpdate(value);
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
