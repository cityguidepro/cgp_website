import { useTranslation } from 'next-i18next';
import ChapterCard from './ChapterCard';
import GuideReader from './GuideReader';
import PageNavigation from '@/components/PageNavigation';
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
    publishedOnly?: boolean;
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
  const mode = data?.publishedOnly ? '?preview=off' : '';
  const chapterLink = base + mode + '#chapter-' + chapter;
  const cat = data?.categories.find((c) => c.slug === chapter);
  const d = data?.detail;
  const items = data?.articles.filter((a) => a.category === cat?.id) || [];
  const index = items.findIndex((a) => a.id === d?.id);
  const title = d?.titleZh || cat?.titleZh || t('滑雪知识');
  const href = (a: Article) =>
    base +
    data?.categories.find((c) => c.id === a.category)?.slug +
    '/' +
    a.slug +
    '/' + mode;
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
                  <Link href={base + mode}>{t('滑雪知识')}</Link> ›{' '}
                </>
              )}
              {cat && d && (
                <>
                  <Link href={chapterLink}>{cat.titleZh}</Link> ›{' '}
                </>
              )}
              <span aria-current="page">{title}</span>
            </nav>
            {!d && heading}
            {!d ? (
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
                <div className={css.grid + ' ' + css.chapterGrid}>
                  {data.categories.map((c, i) => (
                    <ChapterCard
                      key={c.id}
                      slug={c.slug}
                      title={c.titleZh}
                      summary={c.summary}
                      prefix={<span>{String(i + 1).padStart(2, '0')}{c.title !== c.titleZh && ' · ' + c.title} ·</span>}
                      articles={data.articles.filter(a => a.category === c.id).map(a => ({
                        title: a.titleZh, summary: a.summary, href: href(a),
                      }))}
                    />
                  ))}
                </div>
              </>
            ) : (
              <GuideReader
                slug={d.slug}
                label={t('滑雪知识目录')}
                groups={data.categories.map((section) => ({
                  id: section.id,
                  title: section.titleZh,
                  items: data.articles.filter((a) => a.category === section.id).map((a) => ({
                    id: a.id, title: a.titleZh, href: href(a), current: a.id === d.id,
                  })),
                }))}
                headings={d.content.root.children?.map((node, i) =>
                  node.type === 'heading' && (
                    <a key={i} href={'#part-' + i}>
                      <Rich node={{ ...node, type: 'root' }} />
                    </a>
                  )
                )}
              >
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
                      <Link href={chapterLink}>{t('本章目录')}</Link>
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
              </GuideReader>
            )}
          </>
        )}
      </div>
    </DockLayout>
  );
}
