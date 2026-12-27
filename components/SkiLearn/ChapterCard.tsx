import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import type { ReactNode } from 'react';
import css from './learn.module.scss';

type Props = {
  slug: string;
  title: string;
  summary?: string;
  prefix: ReactNode;
  articles: { title: string; href: string; summary?: string }[];
};

export default function ChapterCard({
  slug,
  title,
  summary,
  prefix,
  articles,
}: Props) {
  const { t } = useTranslation('common');
  return (
    <section className={css.chapter} id={'chapter-' + slug}>
      <small>
        {prefix} {t('章节文章数量', { count: articles.length })}
      </small>
      <h3>{title}</h3>
      {summary && <p>{summary}</p>}
      {articles.length ? (
        <ul>
          {articles.map((a) => (
            <li key={a.href}>
              <Link href={a.href} prefetch={false}>
                {a.title}
                {a.summary && <small>{a.summary}</small>}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <small>{t('内容筹备中')}</small>
      )}
    </section>
  );
}
