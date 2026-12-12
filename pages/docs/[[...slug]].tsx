import type { GetStaticPaths, GetStaticProps } from 'next';
import published from '@/data/published-docs.json';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CaretLeft,
  CaretRight,
  FileText,
  Folder,
  List,
  MagnifyingGlass,
  X,
} from '@phosphor-icons/react';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import Skeleton from '@/components/Skeleton';
import styles from '@/styles/docs.module.scss';

type Section = {
  id: number;
  parent_id: number;
  title: string;
  slug: string;
  sort_order: number;
};
type Doc = {
  id: number;
  section_id: number;
  title: string;
  slug: string;
  summary: string;
  content?: string;
  language?: string;
  icon?: string;
  update_time: number;
  section_title?: string;
};
type Settings = {
  site_title: string;
  site_description: string;
  default_language: string;
};
const api = process.env.NEXT_PUBLIC_API_URL;

type Props = {
  navigation: Doc[];
  initialDocument: Doc | null;
  initialSections: Section[];
  initialSettings: Settings;
};

export const getStaticPaths: GetStaticPaths = async ({ locales }) => ({
  paths: (locales || ['cn']).flatMap((locale) =>
    [[], ...published.documents.map((d) => [d.slug])].map((slug) => ({
      params: { slug },
      locale,
    })),
  ),
  fallback: 'blocking',
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const parts = params?.slug || [];
  if (!Array.isArray(parts) || parts.length > 1) return { notFound: true };
  // The local Laravel editor continues to use its own API. Production reads only published documents.
  const hub =
    !api &&
    (process.env.CGP_DOCS_HUB_URL ||
      (process.env.VERCEL_ENV === 'production'
        ? 'https://cgpcms.vercel.app'
        : ''));
  let sections: Section[] = published.sections;
  let entries: Doc[] = published.documents;
  if (hub) {
    const res = await fetch(new URL('/api/cgp-documents/published', hub), {
      signal: AbortSignal.timeout(10000),
      redirect: 'error',
    });
    // Throw on upstream failure so ISR retains the last successful page.
    if (!res.ok) throw new Error('Content Hub unavailable: ' + res.status);
    const feed = await res.json();
    if (!Array.isArray(feed.documents))
      throw new Error('Invalid CGP document feed');
    if (feed.sections !== undefined) {
      if (!Array.isArray(feed.sections)) throw new Error('Invalid directories');
      sections = feed.sections;
      const parents = new Map(sections.map((s) => [s.id, s.parent_id]));
      if (parents.size !== sections.length) throw new Error('Duplicate directory');
      for (const section of sections) {
        const seen = new Set<number>();
        let id = section.id;
        do {
          if (!Number.isInteger(id) || id <= 0 || !parents.has(id) || seen.has(id))
            throw new Error('Invalid directory tree');
          seen.add(id);
          id = parents.get(id)!;
        } while (id !== 0);
      }
    }
    entries = feed.documents.map((d: Doc) => {
      const section = sections.find((s) => s.id === d.section_id);
      if (!section || !d.slug || !d.title || typeof d.content !== 'string')
        throw new Error('Invalid published document');
      return { ...d, section_title: section.title, language: 'zh-CN' };
    });
  }
  const entry = parts.length
    ? entries.find((d) => d.slug === parts[0])
    : entries.find((d) => d.slug === 'welcome') || entries[0];
  if (parts.length && !entry && !api) return { notFound: true, revalidate: 15 };
  return {
    ...(hub ? { revalidate: 15 } : {}),
    props: {
      initialDocument: entry || null,
      navigation: entries.map(({ content, ...metadata }) => metadata),
      initialSections: sections,
      initialSettings: published.settings,
    },
  };
};

export default function Documentation({
  navigation,
  initialDocument,
  initialSections,
  initialSettings,
}: Props) {
  const router = useRouter();
  const [liveSections, setSections] = useState<Section[]>();
  const sections = liveSections ?? initialSections;
  const [liveDocuments, setDocuments] = useState<Doc[]>(navigation);
  const documents = api ? liveDocuments : navigation;
  const [liveDocument, setDocument] = useState<Doc | null>(null);
  const document = api ? liveDocument : initialDocument;
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const [drawer, setDrawer] = useState(false);
  const [loading, setLoading] = useState(Boolean(api));
  const [language, setLanguage] = useState('zh-CN');
  const [settings, setSettings] = useState<Settings>(initialSettings);
  const slug = api
    ? Array.isArray(router.query.slug)
      ? router.query.slug[0]
      : undefined
    : initialDocument?.slug;
  useEffect(() => {
    if (!api) return;
    setLoading(true);
    fetch(`${api}/docs/navigation?language=${encodeURIComponent(language)}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.code === 0) {
          setSections(j.data.sections);
          setDocuments(j.data.documents);
          setSettings((s) => ({ ...s, ...j.data.settings }));
          setOpen({});
          if (
            (!slug || !j.data.documents.some((d: Doc) => d.slug === slug)) &&
            j.data.documents[0]
          )
            router.replace(`/docs/${j.data.documents[0].slug}`);
        }
      })
      .catch(() => setDocument(null))
      .finally(() => setLoading(false));
  }, [language]);
  useEffect(() => {
    if (!slug || !api) return;
    setLoading(true);
    setDocument(null);
    fetch(`${api}/docs/${encodeURIComponent(slug)}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.code === 0) setDocument(j.data.document);
      })
      .catch(() => setDocument(null))
      .finally(() => setLoading(false));
  }, [slug]);
  const filtered = useMemo(() => {
    const key = query.trim().toLowerCase();
    return key
      ? documents.filter((d) =>
          `${d.title} ${d.summary}`.toLowerCase().includes(key),
        )
      : documents;
  }, [documents, query]);
  const roots = sections.filter((s) => !s.parent_id);
  const children = (id: number) => sections.filter((s) => s.parent_id === id);
  const orderedDocuments = useMemo(() => {
    const walk = (parentId: number): Doc[] =>
      sections
        .filter((s) => s.parent_id === parentId)
        .flatMap((section) => [
          ...walk(section.id),
          ...documents.filter((d) => d.section_id === section.id),
        ]);
    return walk(0);
  }, [sections, documents]);
  const currentIndex = orderedDocuments.findIndex((d) => d.slug === slug);
  const previousDocument =
    currentIndex > 0 ? orderedDocuments[currentIndex - 1] : null;
  const nextDocument =
    currentIndex >= 0 && currentIndex < orderedDocuments.length - 1
      ? orderedDocuments[currentIndex + 1]
      : null;
  const sectionHasMatch = (id: number): boolean =>
    filtered.some((d) => d.section_id === id) ||
    children(id).some((s) => sectionHasMatch(s.id));
  const renderSection = (section: Section, depth = 0) => {
    const ownDocs = filtered.filter((d) => d.section_id === section.id);
    const nested = children(section.id);
    if (query && !sectionHasMatch(section.id)) return null;
    let current = document?.section_id;
    const ancestors = new Set<number>();
    while (current && !ancestors.has(current)) {
      ancestors.add(current);
      current = sections.find((s) => s.id === current)?.parent_id;
    }
    const expanded = query
      ? true
      : open[section.id] ?? ancestors.has(section.id);
    const RootIcon = depth === 0 ? BookOpen : Folder;
    return (
      <section
        className={`${styles.navGroup} ${
          depth === 0 ? styles.rootGroup : styles.subGroup
        }`}
        key={section.id}
        style={{ '--depth': depth } as React.CSSProperties}
      >
        <button
          type="button"
          className={styles.sectionToggle}
          onClick={() => setOpen((v) => ({ ...v, [section.id]: !expanded }))}
          aria-expanded={expanded}
        >
          <span className={styles.sectionName}>
            <RootIcon size={depth === 0 ? 17 : 15} />
            <span>{section.title}</span>
          </span>
          {(nested.length > 0 || ownDocs.length > 0) && (
            <CaretRight className={styles.chevron} size={15} />
          )}
        </button>
        {expanded && (
          <div className={styles.sectionChildren}>
            {nested.map((s) => renderSection(s, depth + 1))}
            {ownDocs.map((d) => (
              <Link
                key={d.id}
                href={`/docs/${d.slug}`}
                className={`${styles.documentLink} ${
                  d.slug === slug ? styles.active : ''
                }`}
                aria-current={d.slug === slug ? 'page' : undefined}
                onClick={() => setDrawer(false)}
              >
                <FileText size={14} />
                <span>{d.title}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    );
  };
  return (
    <div className={styles.page}>
      <Head>
        <title>
          {document
            ? `${document.title} · ${settings.site_title}`
            : settings.site_title}
        </title>
        <meta
          name="description"
          content={document?.summary || settings.site_description}
        />
      </Head>
      <header className={styles.header}>
        <button
          className={styles.menu}
          onClick={() => setDrawer(true)}
          aria-label="打开文档目录"
        >
          <List />
        </button>
        <Link href="/explore">
          <Logo size={30} withTitle color="var(--color-logo-text)" />
        </Link>
        <span className={styles.divider} />
        <strong>{settings.site_title}</strong>
        <label className={styles.search}>
          <MagnifyingGlass />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索文档"
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label="清除搜索">
              <X />
            </button>
          )}
        </label>
        <div className={styles.actions}>
          <select
            className={styles.languageSelect}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="文档语言"
          >
            <option value="zh-CN">简体中文</option>
            <option value="zh-TW">繁體中文</option>
            <option value="en">English</option>
          </select>
          <Link href="/docs-admin">文档管理后台</Link>
          <Link href="/explore">返回网站</Link>
          <ThemeToggle />
        </div>
      </header>
      <div className={styles.shell}>
        {drawer && (
          <button
            className={styles.scrim}
            onClick={() => setDrawer(false)}
            aria-label="关闭目录"
          />
        )}
        <aside className={`${styles.sidebar} ${drawer ? styles.open : ''}`}>
          <div className={styles.mobileTitle}>
            <strong>文档目录</strong>
            <button onClick={() => setDrawer(false)}>
              <X />
            </button>
          </div>
          <div className={styles.sidebarIntro}>
            <strong>{settings.site_title}</strong>
            <p>{settings.site_description}</p>
          </div>
          <nav>
            {roots.map((s) => renderSection(s))}
            {!filtered.length && <p>没有匹配的文档</p>}
          </nav>
        </aside>
        <main className={styles.main}>
          {loading ? (
            <div className={styles.loading}>
              <Skeleton width="55%" height={34} />
              <Skeleton width="85%" />
              <Skeleton width="100%" height={220} />
            </div>
          ) : document ? (
            <article>
              <div className={styles.breadcrumb}>
                <Link href="/docs">文档中心</Link>
                <span>/</span>
                <span>{document.section_title}</span>
              </div>
              <h1>{document.title}</h1>
              {document.summary && (
                <p className={styles.summary}>{document.summary}</p>
              )}
              <div className={styles.meta}>
                最后更新：
                {new Date(document.update_time * 1000).toLocaleDateString(
                  language === 'en' ? 'en-CA' : language,
                  { timeZone: 'America/Vancouver' },
                )}
              </div>
              <div
                className={styles.prose}
                dangerouslySetInnerHTML={{ __html: document.content || '' }}
              />
              <nav className={styles.pageNavigation} aria-label="文档翻页">
                {previousDocument ? (
                  <Link
                    href={`/docs/${previousDocument.slug}`}
                    className={styles.previousLink}
                  >
                    <CaretLeft />
                    <span>
                      <small>上一篇</small>
                      <strong>{previousDocument.title}</strong>
                    </span>
                  </Link>
                ) : (
                  <span />
                )}
                {nextDocument ? (
                  <Link
                    href={`/docs/${nextDocument.slug}`}
                    className={styles.nextLink}
                  >
                    <span>
                      <small>下一篇</small>
                      <strong>{nextDocument.title}</strong>
                    </span>
                    <CaretRight />
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            </article>
          ) : (
            <div className={styles.empty}>
              <h1>没有找到文档</h1>
              <p>请选择左侧目录中的文档。</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
