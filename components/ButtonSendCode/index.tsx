import React, { useState, useEffect } from 'react';
import Button from '@/components/Button';
import { useTranslation } from 'next-i18next';

type Props = {
  children?: React.ReactNode;
  disabled?: boolean;
  onClick: () => void;
};

const useCountDown = (second: number) => {
  const [seconds, setSeconds] = useState(second);
  useEffect(() => {
    setTimeout(() => {
      if (seconds > 0) {
        setSeconds(seconds - 1);
      }
    }, 1000);
  }, [seconds]);

  return [seconds, setSeconds] as const;
};

const ButtonSendCode: React.FC<Props> = ({
  children,
  disabled = false,
  onClick,
}) => {
  const { t } = useTranslation('common');
  const [seconds, setSeconds] = useCountDown(0);

  function handleClick() {
    if (disabled) {
      return;
    }
    onClick();
    setSeconds(60);
  }
  return (
    <Button onClick={handleClick} disabled={seconds > 0}>
      {seconds ? <p>{t('%ss 后重发', { s: seconds })}</p> : children}
    </Button>
  );
};

export default ButtonSendCode;
