import styles from './index.module.scss';

type Props = {
  src?: string;
  name?: string;
  size?: 'small' | 'medium' | 'large';
  status?: 'online' | 'offline';
};

export default function Avatar({ src, name = '', size = 'medium', status }: Props) {
  const initials = name.trim().slice(0, 2).toUpperCase() || 'CG';
  return <span className={`${styles.avatar} ${styles[size]}`} aria-label={name || '用户头像'}>
    {src ? <img src={src} alt="" /> : <span aria-hidden="true">{initials}</span>}
    {status && <i className={styles[status]} aria-label={status === 'online' ? '在线' : '离线'} />}
  </span>;
}
