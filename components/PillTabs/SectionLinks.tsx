import Link from 'next/link';
import styles from './index.module.scss';

type Props = {
  label: string;
  items: { href: string; title: string; active: boolean }[];
  className?: string;
};

// Navigable sections retain their URLs and scroll position.
export default function SectionLinks({ label, items, className = '' }: Props) {
  return (
    <nav className={styles.sectionLinks + ' ' + className} aria-label={label}>
      {items.map(({ href, title, active }) => href.startsWith('#') ? (
        <a key={href} href={href} aria-current={active ? 'location' : undefined}>{title}</a>
      ) : (
        <Link key={href} href={href} scroll={false} shallow aria-current={active ? 'page' : undefined}>
          {title}
        </Link>
      ))}
    </nav>
  );
}
