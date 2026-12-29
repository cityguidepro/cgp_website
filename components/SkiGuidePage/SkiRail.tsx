import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'next-i18next';
import { CaretLeft, CaretRight } from '@/components/icons';
import { courseExamples } from '@/data/ski-courses';
import type { ResortInfo } from '@/data/public-resorts';
import ResortCover from './ResortCover';
import css from './SkiRail.module.scss';

export type RailResort = Pick<
  ResortInfo,
  | 'slug'
  | 'name'
  | 'nameZh'
  | 'city'
  | 'coverImage'
  | 'totalTrails'
  | 'totalLifts'
  | 'verticalDrop'
> & { guide: { links: { school: string } } };

export function SkiRail({
  title,
  href,
  children,
  compact = false,
  knowledgeGrid = false,
  mobileTwoColumns = false,
}: {
  title: string;
  href: string;
  children: ReactNode;
  compact?: boolean;
  knowledgeGrid?: boolean;
  mobileTwoColumns?: boolean;
}) {
  const { t } = useTranslation('common');
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const el = ref.current!;
    function update() {
      const start = el.scrollLeft <= 2;
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      setEdges((old) =>
        old.start === start && old.end === end ? old : { start, end },
      );
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener('scroll', update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [children]);
  function move(direction: number) {
    const el = ref.current!;
    const [first, ...rest] = Array.from(el.children);
    if (!first) return;
    const start = first.getBoundingClientRect().left;
    const next = rest.find((item) => item.getBoundingClientRect().left > start + 2);
    if (!next) return;
    const step = next.getBoundingClientRect().left - start;
    el.scrollBy({
      left: direction * step,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }
  return (
    <section className={css.rail} aria-label={t(title)}>
      <header>
        <h2>{t(title)}</h2>
        <Link href={href}>{t('查看全部')} →</Link>
        {!(edges.start && edges.end) && (
          <>
            <button
              type="button"
              aria-label={t('上一张：{{title}}', { title: t(title) })}
              disabled={edges.start}
              onClick={() => move(-1)}
            >
              <CaretLeft size={16} />
            </button>
            <button
              type="button"
              aria-label={t('下一张：{{title}}', { title: t(title) })}
              disabled={edges.end}
              onClick={() => move(1)}
            >
              <CaretRight size={16} />
            </button>
          </>
        )}
      </header>
      <div
        className={css.track}
        data-compact={compact}
        data-knowledge-grid={knowledgeGrid || undefined}
        data-mobile-two-columns={mobileTwoColumns || undefined}
        ref={ref}
        tabIndex={0}
        aria-label={t(title)}
        role="group"
      >
        {children}
      </div>
    </section>
  );
}

export function ResortRail({ items, mobileTwoColumns }: { items: RailResort[]; mobileTwoColumns?: boolean }) {
  const { t, i18n } = useTranslation('common');
  const showChineseName = !i18n.language?.startsWith('en');
  return (
    <SkiRail title="推荐雪场" href="/ski-guide/resorts/" compact mobileTwoColumns={mobileTwoColumns}>
      {items.map((r) => (
        <Link
          key={r.slug}
          className={css.tile}
          href={'/ski-guide/resorts/' + r.slug + '/'}
          target="_blank"
          rel="noopener noreferrer"
        >
          <div className={css.photo}>
            <ResortCover resort={r} />
          </div>
          <small>
            {showChineseName && r.nameZh ? r.nameZh + ' · ' : ''}{r.city}
          </small>
          <strong>{r.name}</strong>
          <span>
            {t('雪道 {{trails}} 条 · 缆车 {{lifts}} 部 · 落差 {{drop}} m', {
              trails: r.totalTrails ?? '—',
              lifts: r.totalLifts ?? '—',
              drop: r.verticalDrop ?? '—',
            })}
          </span>
        </Link>
      ))}
    </SkiRail>
  );
}

export function CourseRail({ items, mobileTwoColumns }: { items: RailResort[]; mobileTwoColumns?: boolean }) {
  const lessons = items
    .flatMap((r) => {
      const school = r.guide.links.school;
      if (!/^https?:\/\//i.test(school)) return [];
      return (
        courseExamples[r.slug] ?? [['滑雪课程', '查看官网安排', school]]
      ).map(([name, info, path], rank) => ({
        r,
        name,
        info,
        rank,
        url: new URL(path, school).href,
      }));
    })
    .sort((a, b) => a.rank - b.rank);
  if (!lessons.length) return null;
  return (
    <SkiRail title="滑雪课程" href="/ski-guide/courses/" compact mobileTwoColumns={mobileTwoColumns}>
      {lessons.map(({ r, name, info, url }) => (
        <a
          key={r.slug + url}
          className={css.tile}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <div className={css.photo}>
            <ResortCover resort={r} />
          </div>
          <small>{r.nameZh || r.name}</small>
          <strong>{name} ↗</strong>
          <span>{info}</span>
        </a>
      ))}
    </SkiRail>
  );
}
