import { useEffect, useRef, type ReactNode } from 'react';
import { useTranslation } from 'next-i18next';
import Link from 'next/link';
import {
  ReaderGroup,
  ReaderLayout,
  type ReaderItem,
} from '@/shared/cgp/Reader';
import css from './learn.module.scss';

type Props = {
  slug: string;
  label: string;
  groups: { id: number | string; title: string; items: ReaderItem[] }[];
  headings: ReactNode;
  children: ReactNode;
};
export default function GuideReader({
  slug,
  label,
  groups,
  headings,
  children,
}: Props) {
  const { t } = useTranslation('common');
  const outline = useRef<HTMLDetailsElement>(null);
  const catalog = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const screen = window.matchMedia('(min-width: 1201px)');
    const sync = () => {
      if (outline.current) outline.current.open = screen.matches;
      if (catalog.current) catalog.current.open = screen.matches;
    };
    sync();
    screen.addEventListener('change', sync);
    return () => screen.removeEventListener('change', sync);
  }, [slug]);

  return (
    <ReaderLayout
      className={'cgp-reader-layout ' + css.reader}
      directory={
        <nav className={css.directory} aria-label={label} key={slug}>
          <details ref={catalog} className={css.catalog}>
            <summary>{t('章节目录')}</summary>
            <div>
              {groups.map(
                (group) =>
                  group.items.length > 0 && (
                    <ReaderGroup
                      key={group.id}
                      title={group.title}
                      showCount
                      items={group.items}
                      renderLink={(props) => (
                        <Link {...props} prefetch={false} />
                      )}
                    />
                  ),
              )}
            </div>
          </details>
        </nav>
      }
      outline={
        <aside aria-label={t('本篇目录')} className={css.directory}>
          <details ref={outline} className={css.catalog} key={slug}>
            <summary>{t('本篇目录')}</summary>
            <div>{headings}</div>
          </details>
        </aside>
      }
    >
      <div className={css.readingColumn}>{children}</div>
    </ReaderLayout>
  );
}
