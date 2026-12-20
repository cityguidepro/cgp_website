import { useEffect, useState } from 'react';

const key = 'cgp.ski.saved';
export default function useSavedResorts() {
  const [saved, setSaved] = useState<number[]>([]);
  useEffect(() => {
    const read = () => {
      try {
        const value = JSON.parse(localStorage.getItem(key) || '[]');
        if (Array.isArray(value)) setSaved(value.filter(Number.isInteger));
      } catch { /* Local storage may be disabled. */ }
    };
    read();
    window.addEventListener('storage', read);
    return () => window.removeEventListener('storage', read);
  }, []);
  function toggleSaved(id:number) {
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved,id];
    setSaved(next);
    try {localStorage.setItem(key, JSON.stringify(next));} catch { /* Keep in memory. */ }
  }
  return {saved,toggleSaved};
}
