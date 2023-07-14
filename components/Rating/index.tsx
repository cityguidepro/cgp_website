import React, { useState } from 'react';
import styles from './index.module.scss';
// import { Star } from '@phosphor-icons/react';
import Star from '@phosphor-icons/react/dist/icons/Star';

type Props = {
  size?: number;
  value: number;
};

function getRateList(value: number) {
  let _value = Number(value) || 0;
  if (_value > 5) _value = 5;
  if (_value < 0) _value = 0;
  let rest = 5 - _value;
  let list = [];
  for (let i = 0; i < _value; ++i) {
    list.push(true);
  }
  for (let i = 0; i < rest; ++i) {
    list.push(false);
  }
  return list;
}

const Rating: React.FC<Props> = ({ size = 16, value = 0 }) => {
  const [rateList] = useState(getRateList(value));
  return (
    <span className={styles.rating}>
      {(rateList || []).map((item, index) => (
        <React.Fragment key={index}>
          {item ? (
            <Star size={size} weight="fill" />
          ) : (
            <Star size={size} color="#24292e" />
          )}
        </React.Fragment>
      ))}
    </span>
  );
};

export default Rating;
