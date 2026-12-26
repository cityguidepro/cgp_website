import { useTranslation } from 'next-i18next';
import { ReaderGroup, ReaderLayout } from '@/shared/cgp/Reader';
import PageNavigation from '@/components/PageNavigation';
import { useEffect, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import DockLayout from '@/components/Dock/Layout';
import SkiGuideNav from '@/components/SkiGuideNav';
import css from './learn.module.scss';

const base = '/ski-guide/learn/';
type Entry = {
  id: number;
  slug: string;
  title: string;
  titleZh: string;
  summary?: string;
};
type Article = Entry & {
  category: number;
  activity: string;
  skillLevel: string;
  articleType: string;
};
type Block = {
  type: string;
  text?: string;
  children?: Block[];
  format?: number;
  tag?: string;
  fields?: { url?: string };
};
type Detail = Article & {
  content: { root: Block };
  coverImage?: string;
  videoUrl?: string;
  keyPoints?: string;
  commonMistakes?: string;
  safetyTips?: string;
  terms: Entry[];
  references: (Entry & { url: string })[];
  relatedArticles: number[];
  relatedResorts: { slug: string; name: string }[];
  lastReviewedAt: string;
  reviewedBy: string;
};
export type LearnProps = {
  chapter: string;
  data: null | {
    preview?: boolean;
    categories: Entry[];
    paths: (Entry & { articles: number[] })[];
    articles: Article[];
    detail?: Detail;
  };
};
function Rich({ node: n }: { node: Block }): JSX.Element {
  const children = n.children?.map((child, i) => <Rich key={i} node={child} />);
  switch (n.type) {
    case 'text': {
      const text = Number(n.format) & 1 ? <strong>{n.text}</strong> : n.text;
      return Number(n.format) & 2 ? <em>{text}</em> : <>{text}</>;
    }
    case 'paragraph':
      return <p>{children}</p>;
    case 'heading':
      return n.tag === 'h3' ? <h3>{children}</h3> : <h2>{children}</h2>;
    case 'list':
      return n.tag === 'ol' ? <ol>{children}</ol> : <ul>{children}</ul>;
    case 'listitem':
      return <li>{children}</li>;
    case 'linebreak':
      return <br />;
    case 'quote':
      return <blockquote>{children}</blockquote>;
    case 'autolink':
    case 'link':
      return n.fields?.url?.startsWith('https://') ? (
        <a href={n.fields.url}>{children}</a>
      ) : (
        <>{children}</>
      );
    default:
      return <>{children}</>;
  }
}
export default function Learn({ data, chapter }: LearnProps) {
  const { t } = useTranslation('common');
  const cat = data?.categories.find((c) => c.slug === chapter);
  const d = data?.detail;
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
  }, [d?.slug]);
  const items = data?.articles.filter((a) => a.category === cat?.id) || [];
  const index = items.findIndex((a) => a.id === d?.id);
  const title = d?.titleZh || cat?.titleZh || t('滑雪知识');
  const href = (a: Article) =>
    base +
    data?.categories.find((c) => c.id === a.category)?.slug +
    '/' +
    a.slug +
    '/';
  const links = (ids: number[]) =>
    ids
      .map((id) => data?.articles.find((a) => a.id === id))
      .map(
        (a) =>
          a && (
            <li key={a.id}>
              <Link href={href(a)}>{a.titleZh}</Link>
            </li>
          ),
      );
  const heading = (
    <header>
      <small>
        {data?.preview && (
          <span className={css.preview}>{t('本地草稿预览 · 未审核')}</span>
        )}
        {d?.title || cat?.title || 'SKI GUIDE / LEARN'}
      </small>
      <h1>{title}</h1>
      {!d && (
        <p>{cat?.summary || t('选择一条学习路径，或按章节查找你关心的问题。')}</p>
      )}
    </header>
  );
  return (
    <DockLayout>
      <Head>
        <title>{title} · CGP {t('滑雪指南')}</title>
        <meta
          name="description"
          content={
            d?.summary || cat?.summary || t('按章节探索滑雪装备、雪场和出行知识。')
          }
        />
      </Head>
      <div className={'community-content ' + css.page}>
        <SkiGuideNav />
        {!data ? (
          <p role="alert">
            {t('暂时无法加载滑雪知识。')}
            <button onClick={() => location.reload()}>{t('重新加载')}</button>
          </p>
        ) : (
          <>
            <nav
              className={cat ? css.trail : css.mobileTrail}
              aria-label={t('面包屑导航')}
            >
              <Link href="/explore/">{t('首页')}</Link> ›{' '}
              <Link href="/ski-guide/">{t('滑雪指南')}</Link> ›
              {cat && (
                <>
                  <Link href={base}>{t('滑雪知识')}</Link> ›{' '}
                </>
              )}
              {cat && d && (
                <>
                  <Link href={base + chapter + '/'}>{cat.titleZh}</Link> ›{' '}
                </>
              )}
              <span aria-current="page">{title}</span>
            </nav>
            {!d && heading}
            {!cat ? (
              <>
                <h2>{t('学习路径')}</h2>
                <div className={css.grid}>
                  {data.paths.map((p) => (
                    <section key={p.id}>
                      <h3>{p.titleZh}</h3>
                      <p>{p.summary}</p>
                      {p.articles.length ? (
                        <ol>{links(p.articles)}</ol>
                      ) : (
                        <small>{t('内容筹备中')}</small>
                      )}
                    </section>
                  ))}
                </div>
                <h2>{t('全部章节')}</h2>
                <div className={css.grid}>
                  {data.categories.map((c, i) => (
                    <Link key={c.id} href={base + c.slug + '/'}>
                      <small>
                        {String(i + 1).padStart(2, '0')} · {c.title}
                      </small>
                      <h3>{c.titleZh}</h3>
                      <p>{c.summary}</p>
                      <small>
                        {t('章节文章数量', {
                          count: data.articles.filter((a) => a.category === c.id).length,
                        })} →
                      </small>
                    </Link>
                  ))}
                </div>
              </>
            ) : !d ? (
              <div className={css.list}>
                {items.length ? (
                  items.map((a) => (
                    <Link key={a.id} href={href(a)}>
                      <small>
                        {a.skillLevel} · {a.activity} · {a.articleType}
                      </small>
                      <h3>{a.titleZh}</h3>
                      <p>{a.summary}</p>
                    </Link>
                  ))
                ) : (
                  <section>
                    {t('本章文章正在编写中。')}<Link href={base}>{t('查看其他章节')} →</Link>
                  </section>
                )}
              </div>
            ) : (
              <ReaderLayout
                className={`cgp-reader-layout ${css.reader}`}
                directory={
                  <nav
                    className={css.directory}
                    aria-label={t('滑雪知识目录')}
                    key={d.slug}
                  >
                    <details ref={catalog} className={css.catalog}>
                      <summary>{t('章节目录')}</summary>
                      <div>
                        {data.categories.map((section) => {
                          const entries = data.articles.filter(
                            (a) => a.category === section.id,
                          );
                          if (!entries.length) return null;
                          return (
                            <ReaderGroup
                              key={section.id}
                              title={section.titleZh}
                              showCount
                              items={entries.map((a) => ({
                                id: a.id,
                                title: a.titleZh,
                                href: href(a),
                                current: a.id === d.id,
                              }))}
                              renderLink={(props) => (
                                <Link {...props} prefetch={false} />
                              )}
                            />
                          );
                        })}
                      </div>
                    </details>
                  </nav>
                }
                outline={
                  <aside aria-label={t('本篇目录')} className={css.directory}>
                    <details ref={outline} className={css.catalog} key={d.slug}>
                      <summary>{t('本篇目录')}</summary>
                      <div>
                        {d.content.root.children?.map(
                          (node, i) =>
                            node.type === 'heading' && (
                              <a key={i} href={'#part-' + i}>
                                <Rich node={{ ...node, type: 'root' }} />
                              </a>
                            ),
                        )}
                      </div>
                    </details>
                  </aside>
                }
              >
                <div className={css.readingColumn}>
                  <article>
                    {heading}
                    {d.coverImage && <img alt={title} src={d.coverImage} />}
                    {d.content.root.children?.map((node, i) =>
                      node.type === 'heading' ? (
                        <h2 key={i} id={'part-' + i}>
                          <Rich node={{ ...node, type: 'root' }} />
                        </h2>
                      ) : (
                        <Rich key={i} node={node} />
                      ),
                    )}
                    {d.videoUrl && <a href={d.videoUrl}>{t('观看教学视频')} ↗</a>}
                    {d.keyPoints &&
                      !d.keyPoints
                        .split('\n')
                        .every((k) =>
                          d.content.root.children?.some(
                            (n) =>
                              n.type === 'heading' &&
                              n.children?.[0]?.text === k,
                          ),
                        ) && (
                        <section>
                          <h2>{t('核心要点')}</h2>
                          <ul>
                            {d.keyPoints.split('\n').map((k, i) => (
                              <li key={i}>{k}</li>
                            ))}
                          </ul>
                        </section>
                      )}
                    {Object.entries({
                      常见错误: d.commonMistakes,
                      安全提示: d.safetyTips,
                    }).map(
                      ([k, v]) =>
                        v && (
                          <section key={k}>
                            <h2>{t(k)}</h2>
                            <ul>
                              {v
                                .split('\n')
                                .filter(Boolean)
                                .map((line, i) => (
                                  <li key={i}>{line}</li>
                                ))}
                            </ul>
                          </section>
                        ),
                    )}
                    {d.terms.map((t) => (
                      <details key={t.id}>
                        <summary>
                          {t.titleZh} · {t.title}
                        </summary>
                        {t.summary}
                      </details>
                    ))}
                    {!!d.relatedArticles.length && (
                      <>
                        <h2>{t('相关阅读')}</h2>
                        <ul>{links(d.relatedArticles)}</ul>
                      </>
                    )}
                    {d.relatedResorts.map((r) => (
                      <p key={r.slug}>
                        <Link target="_blank" rel="noopener noreferrer" href={'/ski-guide/resorts/' + r.slug + '/'}>
                          {r.name} · {t('查看雪场')} →
                        </Link>
                      </p>
                    ))}
                    {!!d.references.length && (
                      <>
                        <h2>{t('参考资料')}</h2>
                        {d.references.map((s) => (
                          <p key={s.id}>
                            <a href={s.url}>{s.titleZh} ↗</a>
                          </p>
                        ))}
                      </>
                    )}
                    <small>
                      {data.preview
                        ? '草稿 · 待专业审核'
                        : '审核 · ' +
                          d.reviewedBy +
                          ' · ' +
                          d.lastReviewedAt?.slice(0, 10)}
                    </small>
                    <footer>
                      <Link href={base + chapter + '/'}>{t('本章目录')}</Link>
                    </footer>
                  </article>
                  <PageNavigation
                    label={t('章节翻页')}
                    previous={
                      items[index - 1] && {
                        title: items[index - 1].titleZh,
                        href: href(items[index - 1]),
                      }
                    }
                    next={
                      items[index + 1] && {
                        title: items[index + 1].titleZh,
                        href: href(items[index + 1]),
                      }
                    }
                  />
                </div>
              </ReaderLayout>
            )}
          </>
        )}
      </div>
    </DockLayout>
  );
}
