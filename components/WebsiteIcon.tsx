import { useState } from 'react';
import { Globe } from '@/components/icons';
import icons from '@/data/site-icons.json';
import styles from '@/components/DirectoryPage/index.module.scss';

const favicons: Record<string, string> = icons;
function faviconFor(url?: string) {
  if (!url) return '';
  try {
    const { hostname, origin, protocol } = new URL(url);
    if (!['https:', 'http:'].includes(protocol)) return '';
    const cached = favicons[hostname];
    return cached ? '/site-icons/' + cached : origin + '/favicon.ico';
  } catch {
    return '';
  }
}

export default function WebsiteIcon({
  url,
  logo,
}: {
  url?: string;
  logo?: string;
}) {
  const favicon = faviconFor(url);
  const custom = logo && !/\/favicon\.ico(?:[?#]|$)/i.test(logo) ? logo : '';
  const sources = Array.from(
    new Set([custom, favicon, logo].filter((s): s is string => !!s)),
  );
  return (
    <span aria-hidden className={styles.avatar}>
      <IconImage key={JSON.stringify(sources)} sources={sources} />
    </span>
  );
}

function IconImage({ sources }: { sources: string[] }) {
  const [attempt, retry] = useState(0);
  const src = sources[attempt];
  return src ? (
    <img
      key={src}
      width={30}
      height={30}
      src={src}
      loading="lazy"
      referrerPolicy="no-referrer"
      alt=""
      onError={() => retry(attempt + 1)}
    />
  ) : (
    <Globe size={24} />
  );
}
