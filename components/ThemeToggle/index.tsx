import { useTranslation } from 'next-i18next';
import { useEffect, useState } from 'react';
import { Moon, Sun } from '@/components/icons';
import styles from './index.module.scss';

const THEME_KEY = 'cgp-theme';

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { t } = useTranslation('common');
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark-theme'));
  }, []);

  const toggleTheme = () => {
    const nextDark = !dark;
    document.documentElement.classList.toggle('dark-theme', nextDark);
    document.documentElement.style.colorScheme = nextDark ? 'dark' : 'light';
    localStorage.setItem(THEME_KEY, nextDark ? 'dark' : 'light');
    setDark(nextDark);
  };

  return (
    <button
      type="button"
      className={`${styles.toggle} ${className}`}
      onClick={toggleTheme}
      aria-label={t(dark ? '切换到浅色模式' : '切换到深色模式')}
      title={t(dark ? '浅色模式' : '深色模式')}
    >
      {dark ? <Sun size={21} /> : <Moon size={21} />}
    </button>
  );
}
