import { useTranslation } from 'next-i18next';
import TopbarSurface from '@/components/TopbarActions/TopbarSurface';
import Link from 'next/link';
import { BookOpen, MagnifyingGlass, X } from '@/components/icons';
import CommunityTopbarStart from '@/components/TopbarActions/CommunityTopbarStart';
import TopbarActions from '@/components/TopbarActions';
import styles from '@/styles/docs.module.scss';

type SearchProps = {
  noun: string;
  query: string;
  onQueryChange: (value: string) => void;
};

export function ReaderSearch({ noun, query, onQueryChange }: SearchProps) {
  const { t } = useTranslation('common');
  const label = t(noun === '知识' ? '搜索知识' : '搜索文档');
  return (
    <label className={styles.search}>
      <MagnifyingGlass aria-hidden="true" />
      <input
        type="search"
        aria-label={label}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder={label}
      />
      {query && (
        <button type="button" onClick={() => onQueryChange('')} aria-label={t('清除搜索')}>
          <X />
        </button>
      )}
    </label>
  );
}

type TopbarProps = SearchProps & {
  knowledge: boolean;
  drawerOpen?: boolean;
  onOpenDirectory?: () => void;
  embedded?: boolean;
};

export default function ReaderTopbar({
  knowledge,
  drawerOpen,
  onOpenDirectory,
  embedded = false,
  ...search
}: TopbarProps) {
  const { t } = useTranslation('common');
  const directoryLabel = t(knowledge ? '打开知识目录' : '打开文档目录');

  return (
    <TopbarSurface className={styles.header} embedded={embedded}>
      <CommunityTopbarStart activeModule={knowledge ? 'commerce' : 'local'} />
      <ReaderSearch {...search} />
      <div className={styles.actions}>
        <Link
          href={
            knowledge
              ? 'https://admin.cityguidepro.ca/admin/collections/cgp-knowledge'
              : '/docs-admin'
          }
        >
          {t(knowledge ? '知识管理后台' : '文档管理后台')}
        </Link>
        {onOpenDirectory && (
          <button
            type="button"
            className={styles.menu}
            onClick={onOpenDirectory}
            aria-label={directoryLabel}
            title={directoryLabel}
            aria-expanded={drawerOpen}
            aria-controls="reader-directory"
          >
            <BookOpen />
          </button>
        )}
        <TopbarActions showMobileMenu={!embedded} />
      </div>
    </TopbarSurface>
  );
}
