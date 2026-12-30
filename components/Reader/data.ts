import type { GetStaticPaths, GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import published from '@/data/published-docs.json';
export type Section = {
  id: number;
  parent_id: number;
  title: string;
  slug: string;
  sort_order: number;
};
export type Doc = {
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
export type Settings = {
  site_title: string;
  site_description: string;
  default_language: string;
};

export type Props = {
  knowledge: boolean;
  readerApi: string | null;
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

export const loadReader =
  (knowledge: boolean): GetStaticProps<Props> =>
  async ({ params, locale }) => {
    const parts = params?.slug || [];
    if (!Array.isArray(parts) || parts.length > 1) return { notFound: true };
    // The local Laravel editor continues to use its own API. Production reads only published documents.
    const hub = knowledge
      ? process.env.CGP_KNOWLEDGE_HUB_URL || 'https://admin.cityguidepro.ca'
      : process.env.CGP_DOCS_HUB_URL ||
        (process.env.VERCEL_ENV === 'production'
          ? 'https://admin.cityguidepro.ca'
          : undefined);
    const api = !knowledge && !hub ? process.env.NEXT_PUBLIC_API_URL : undefined;
    let sections: Section[] = published.sections;
    let entries: Doc[] = published.documents;
    if (hub) {
      let feed: { documents?: Doc[]; sections?: Section[] } | null = null;
      try {
        const res = await fetch(
          new URL(
            knowledge
              ? '/api/cgp-knowledge/published'
              : '/api/cgp-documents/published',
            hub,
          ),
          {
            signal: AbortSignal.timeout(10000),
            redirect: 'error',
          },
        );
        if (!res.ok) throw new Error('Content Hub unavailable: ' + res.status);
        feed = await res.json();
      } catch (error) {
        if (!knowledge) throw error;
        // Knowledge pages have a checked repository snapshot for build-time fallback.
        feed = null;
      }
      if (!feed) feed = { documents: published.documents, sections: published.sections };
      if (!Array.isArray(feed.documents)) throw new Error('Invalid CGP document feed');
      if (feed.sections !== undefined) {
        if (!Array.isArray(feed.sections))
          throw new Error('Invalid directories');
        sections = feed.sections;
        const parents = new Map(sections.map((s) => [s.id, s.parent_id]));
        if (parents.size !== sections.length)
          throw new Error('Duplicate directory');
        for (const section of sections) {
          const seen = new Set<number>();
          let id = section.id;
          do {
            if (
              !Number.isInteger(id) ||
              id <= 0 ||
              !parents.has(id) ||
              seen.has(id)
            )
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
    if (parts.length && !entry && !api)
      return { notFound: true, revalidate: 15 };
    return {
      ...(hub ? { revalidate: 15 } : {}),
      props: {
        ...(await serverSideTranslations(locale ?? 'cn', ['common'])),
        initialDocument: entry || null,
        navigation: entries.map(({ content, ...metadata }) => metadata),
        initialSections: sections,
        knowledge,
        readerApi: api || null,
        initialSettings: knowledge
          ? {
              ...published.settings,
              site_title:
                locale === 'en'
                  ? 'Knowledge'
                  : locale === 'tc'
                  ? '知識中心'
                  : '知识中心',
              site_description: 'Canada Commerce Community · Knowledge',
            }
          : published.settings,
      },
    };
  };
