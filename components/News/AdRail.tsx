import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'next-i18next';
import { ArrowSquareOut } from '@/components/icons';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import styles from './index.module.scss';

type Campaign = {
  advertiser: string;
  title: string;
  image: string;
  alt?: string;
  href: string;
  enabled: boolean;
  startsAt?: string;
  endsAt?: string;
};
type Slots = Partial<Record<'A' | 'B', Campaign>>;

type Page = 'home' | 'news' | 'pal' | 'market' | 'knowledge' | 'docs';
const examples: Slots = {
  A: {
    advertiser: 'CityGuidePro',
    title: '探索大温社区与房源',
    image: '/figma/real-estate/north-vancouver.jpg',
    alt: '北温哥华社区风光',
    href: '/real-estate/',
    enabled: true,
  },
  B: {
    advertiser: 'CityGuidePro',
    title: '为家里找个维修帮手',
    image: '/figma/home/bathroom.jpg',
    alt: '浴室洗手台',
    href: '/local-service/',
    enabled: true,
  },
};

const previews: Record<Page, Slots> = {
  home: examples,
  news: examples,
  docs: {}, 
  knowledge: {
    A: { ...examples.A!, title: '服务商目录', href: '/directory/' },
    B: { ...examples.B!, title: '本地服务' },
  },
  pal: {
    A: {
      ...examples.A!,
      title: '二手好物',
      image: '/figma/market/iphone.jpg',
      alt: 'iPhone',
      href: '/market/',
    },
    B: {
      ...examples.B!,
      title: '新闻',
      image: '/figma/home/house.jpg',
      alt: '新闻',
      href: '/news/',
    },
  },
  market: {
    A: { ...examples.A!, title: '找搭子', alt: '找搭子', href: '/pal/' },
    B: {
      ...examples.B!,
      title: '本地服务',
      alt: '本地服务',
      image: '/figma/home/house.jpg',
    },
  },
};

export function AdColumns({
  page,
  children,
  sidebar,
}: {
  page: Page;
  children: ReactNode;
  sidebar?: ReactNode;
}) {
  return (
    <div className={'community-content ' + styles.columns} data-page={page}>
      {children}
      <AdRail key={page} page={page} sidebar={sidebar} />
    </div>
  );
}

function active(ad: Campaign, now: number) {
  if (
    !ad.enabled ||
    (ad.startsAt && !(Date.parse(ad.startsAt) <= now)) ||
    (ad.endsAt && !(now < Date.parse(ad.endsAt)))
  )
    return false;
  try {
    const url = new URL(ad.href, window.location.origin);
    return (
      (url.protocol === 'https:' ||
        (url.protocol === 'http:' && url.origin === window.location.origin)) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

function AdRail({ page, sidebar }: { page: Page; sidebar?: ReactNode }) {
  const { t } = useTranslation('common');
  const rail = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [slots, setSlots] = useState<Slots>({});
  const [broken, setBroken] = useState<string[]>([]);
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    const element = rail.current;
    if (!element?.parentElement) return;
    // The same container query governs layout and whether to request adverts.
    const observer = new ResizeObserver(() => {
      setVisible(getComputedStyle(element).getPropertyValue('--rail-enabled').trim() === '1');
    });
    observer.observe(element.parentElement);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible) return;
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch('/api/ads?page=' + page, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const result = await res.json();
        if (controller.signal.aborted) return;
        const preview = DEMO_CONTENT_ENABLED && result.configured === false;
        setDemo(preview);
        setSlots(preview ? previews[page] : result.slots);
      } catch {
        /* A failed ad request must not block the feed. */
      }
    }
    void load();
    const timer = setInterval(load, 60000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [page, visible]);
  return (
    <aside ref={rail} className={styles.rail} aria-label={sidebar ? t('本地生活') : t('广告')}>
      {sidebar}
      {visible &&
        (['A', 'B'] as const).map((slot) => {
          const ad = slots[slot];
          if (!ad || broken.includes(ad.image) || !active(ad, Date.now())) {
            if ((page !== 'knowledge' && page !== 'docs') || process.env.NODE_ENV !== 'development') return null;
            return (
              <div key={slot} className={styles.previewSlot}>
                {t('广告')} · {slot}
              </div>
            );
          }
          return (
            <a
              key={slot}
              className={styles.ad}
              href={ad.href}
              target="_blank"
              rel="sponsored noopener noreferrer"
            >
              <img
                src={ad.image}
                alt={demo && ad.alt ? t(ad.alt) : ad.title || ad.advertiser}
                loading="lazy"
                decoding="async"
                onError={() => setBroken((old) => [...old, ad.image])}
              />
              <span className={styles.label}>{t('广告')}</span>
              <div>
                {ad.title && <strong>{demo ? t(ad.title) : ad.title}</strong>}
              </div>
              <ArrowSquareOut size={18} aria-hidden />
            </a>
          );
        })}
    </aside>
  );
}
