import { CommunitySidebar } from '@/components/Dock/Layout';
import type { Doc, Section, Settings, Props } from './data';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CaretLeft,
  CaretRight,
  Folder,
  List,
  MagnifyingGlass,
  X,
} from '@/components/icons';
import Logo from '@/components/Logo';
import TopbarActions from '@/components/TopbarActions';
import Skeleton from '@/components/Skeleton';
import styles from '@/styles/docs.module.scss';

export default function Documentation({
  knowledge,
  navigation,
  initialDocument,
  initialSections,
  initialSettings,
}: Props) {
  const router = useRouter();
  const api = knowledge ? undefined : process.env.NEXT_PUBLIC_API_URL;
  const root = knowledge ? '/knowledge' : '/docs';
  const noun = knowledge ? '知识' : '文档';
  const [liveSections, setSections] = useState<Section[]>();
  const sections = liveSections ?? initialSections;
  const [liveDocuments, setDocuments] = useState<Doc[]>(navigation);
  const documents = api ? liveDocuments : navigation;
  const [liveDocument, setDocument] = useState<Doc | null>(null);
  const document = api ? liveDocument : initialDocument;
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const [expanded, setExpanded] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [loading, setLoading] = useState(Boolean(api));
  const language =
    router.locale === 'en' ? 'en' : router.locale === 'tc' ? 'zh-TW' : 'zh-CN';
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
            router.replace(`${root}/${j.data.documents[0].slug}`);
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
        className={styles.navGroup}
        key={section.id}
        style={
          { '--indent': `${Math.min(depth, 2) * 8}px` } as React.CSSProperties
        }
      >
        <button
          type="button"
          className={styles.sectionToggle}
          onClick={() => setOpen((v) => ({ ...v, [section.id]: !expanded }))}
          aria-expanded={expanded}
        >
          <span className={styles.sectionName}>
            <RootIcon size={depth === 0 ? 22 : 18} />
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
                href={`${root}/${d.slug}`}
                className={`${styles.documentLink} ${
                  d.slug === slug ? styles.active : ''
                }`}
                aria-current={d.slug === slug ? 'page' : undefined}
                onClick={() => setDrawer(false)}
              >
                {depth !== 1 && <Folder size={18} />}
                <span>{d.title}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    );
  };
  useEffect(() => {
    if (!drawer) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawer(false);
    };
    window.addEventListener('keydown', onEscape);
    const body = window.document.body;
    const previousOverflow = body.style.overflow;
    body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onEscape);
      body.style.overflow = previousOverflow;
    };
  }, [drawer]);

  const searchField = (
    <label className={styles.search}>
          <MagnifyingGlass />
          <input
            type="search"
            aria-label={`搜索${noun}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`搜索${noun}`}
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label="清除搜索">
              <X />
            </button>
          )}
        </label>
  );
  return (
    <div className={styles.page} data-expanded={expanded}>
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
          aria-label={`打开${noun}目录`}
          aria-expanded={drawer}
          aria-controls="reader-directory"
        >
          <List />
        </button>
        <Link href="/explore">
          <Logo size={30} withTitle color="#173c3d" />
        </Link>
        <span className={styles.divider} />
        <strong>{settings.site_title}</strong>
        {searchField}
        <div className={styles.actions}>
          <Link
            href={
              knowledge
                ? 'https://cgpcms.vercel.app/admin/collections/cgp-knowledge'
                : '/docs-admin'
            }
          >
            {noun}管理后台
          </Link>
          <TopbarActions showMobileMenu={false} />
        </div>
      </header>
      <CommunitySidebar
        expanded={expanded}
        onToggle={() => setExpanded((v) => !v)}
      />
      <div className={styles.shell}>
        {drawer && (
          <button
            className={styles.scrim}
            onClick={() => setDrawer(false)}
            aria-label="关闭目录"
          />
        )}
        <aside id="reader-directory" className={`${styles.sidebar} ${drawer ? styles.open : ''}`}>
          <div className={styles.mobileTitle}>
            <strong>{noun}目录</strong>
            <button type="button" onClick={() => setDrawer(false)} aria-label="关闭目录">
              <X />
            </button>
          </div>
          <div className={styles.drawerSearch}>{searchField}</div>
          <nav>
            {roots.map((s) => renderSection(s))}
            {!filtered.length && <p>没有匹配的{noun}</p>}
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
                <Link href={root}>
                  {knowledge ? settings.site_title : '文档中心'}
                </Link>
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
              <nav className={styles.pageNavigation} aria-label={`${noun}翻页`}>
                {previousDocument ? (
                  <Link
                    href={`${root}/${previousDocument.slug}`}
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
                    href={`${root}/${nextDocument.slug}`}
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
              <h1>没有找到{noun}</h1>
              <p>请选择左侧目录中的{noun}。</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
