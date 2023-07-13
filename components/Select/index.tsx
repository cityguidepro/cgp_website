import React, { HtmlHTMLAttributes } from 'react';
import classnames from 'classnames';
import styles from './index.module.scss';

type Props = {
  children?: React.ReactNode;
  id?: string;
  fullWidth?: boolean;
  value: string;
  onChange: (value: API.TCountryCode) => void;
  options: {
    value: API.TCountryCode;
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
    onChange(e.target.value as API.TCountryCode);
  };
  return (
    <div className={customClassName}>
      <select
        className={styles.select}
        id={id}
        onChange={handleChange}
        value={value}
      >
        <option value="" disabled hidden>
          Please Choose...
        </option>
        {options.map((item) => (
          <option key={item.text} value={item.value || item.text}>
            {getText(item.text)}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Select;
