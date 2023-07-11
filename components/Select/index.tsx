import React, { HtmlHTMLAttributes } from 'react';
import classnames from 'classnames';
import styles from './index.module.scss';

type Props = {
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
  ...props
}) => {
  const customClassName = classnames(
    styles.custom,
    fullWidth ? styles.full : '',
  );
  function getText(value: string) {
    if (value === undefined) return '';
    if (value === null) return '';
    return value;
  }
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(e.target.value);
  };
  return (
    <div className={customClassName}>
      <select
        className={styles.select}
        id={id}
        onChange={handleChange}
        defaultValue={value}
      >
        <option defaultValue="" disabled hidden>
          Please Choose...
        </option>
        {options.map((item) => (
          <option key={item.text} defaultValue={item.value || item.text}>
            {getText(item.text)}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Select;
