import { CgpNativeSelect } from '@/shared/cgp/controls';
import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import SearchInput from '@/components/SearchInput';
import EmptyState from '@/components/EmptyState';
import { MapPin } from '@/components/icons';
import type { ResortInfo } from '@/data/public-resorts';
import ResortCover from './ResortCover';
import layout from '@/components/RealEstatePage/index.module.scss';
import card from './ResortCard.module.scss';
import css from './Courses.module.scss';

import { courseExamples, type Course } from '@/data/ski-courses';

function CourseCard({
  resort,
  lessons,
}: {
  resort: ResortInfo;
  lessons: Course[];
}) {
  const { t } = useTranslation('common');
  const school = resort.guide.links.school;
  return (
    <article className={card.card + ' ' + css.course}>
      <a
        className={card.cover}
        href={school}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t('{{name}} 官网课程', { name: resort.name })}
      >
        <ResortCover resort={resort} />
        <span>{t('滑雪课程')}</span>
      </a>
      <div className={card.body}>
        <div className={card.location}>
          <MapPin size={15} />
          {resort.city}, {resort.provinceCode}
        </div>
        <h2>
          <a href={school} target="_blank" rel="noopener noreferrer">
            {resort.name}
          </a>
        </h2>
        <small>{resort.nameZh}</small>
        {!!lessons.length && (
          <ul className={css.lessons}>
            {lessons.map(([name, info, path]) => (
              <li key={path}>
                <a
                  href={new URL(path, school).href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <strong>{name}</strong>
                  <small>{info}</small>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        {resort.guide.lessons && (
          <details open={!lessons.length}>
            <summary>{t('选课提示')}</summary>
            <p>{resort.guide.lessons}</p>
          </details>
        )}
        <footer>
          <a href={school} target="_blank" rel="noopener noreferrer">
            {t('查看官网课程')} ↗
          </a>
        </footer>
      </div>
    </article>
  );
}

export default function CourseDirectory({
  catalog,
}: {
  catalog: ResortInfo[];
}) {
  const { t } = useTranslation('common');
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const courses = catalog.filter((r) =>
    /^https?:\/\//i.test(r.guide.links.school),
  );
  const cities = Array.from(
    new Set(courses.map((r) => r.city).filter(Boolean)),
  );
  const term = query
    .trim()
    .toLowerCase()
    .replace(/私教/g, '私人教练')
    .replace(/\s+/g, '');
  const matches = (value: string) =>
    value
      .toLowerCase()
      .replace(/私教/g, '私人教练')
      .replace(/\s+/g, '')
      .includes(term);
  const results = courses
    .filter((r) => !city || r.city === city)
    .flatMap((resort) => {
      const examples = courseExamples[resort.slug] ?? [];
      const all = matches(
        [
          resort.name,
          resort.nameZh,
          ...resort.aliases,
          resort.city,
          resort.provinceCode,
          '滑雪课程',
        ].join(' '),
      );
      const lessons = all
        ? examples
        : examples.filter(([name, info]) => matches(name + info));
      if (!all && !lessons.length && !matches(resort.guide.lessons || ''))
        return [];
      return [{ resort, lessons: lessons.length ? lessons : examples }];
    });
  return (
    <>
      <div className={layout.mlsToolbar}>
        <div className={css.controls}>
          <SearchInput
            aria-label={t('搜索滑雪课程')}
            placeholder={t('搜索雪场或课程，如私教、双板')}
            value={query}
            onChange={setQuery}
          />
          <CgpNativeSelect
            aria-label={t('选择城市')}
            value={city}
            onChange={(e) => setCity(e.target.value)}
          >
            <option value="">{t('全部城市')}</option>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </CgpNativeSelect>
          {(city || query) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCity('');
              }}
            >
              {t('清除筛选')}
            </button>
          )}
        </div>
      </div>
      <p className={layout.resultCount} aria-live="polite">
        {t('课程雪场数量', { count: results.length })} ·{' '}
        {t('课程安排、价格及余位以官网为准')}
      </p>
      {results.length ? (
        <section className={layout.mlsGrid} aria-label={t('滑雪课程')}>
          {results.map(({ resort, lessons }) => (
            <CourseCard lessons={lessons} key={resort.slug} resort={resort} />
          ))}
        </section>
      ) : (
        <EmptyState title={t(courses.length ? '没有匹配的课程' : '暂无课程')} />
      )}
    </>
  );
}
