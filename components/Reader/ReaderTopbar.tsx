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
  return (
    <label className={styles.search}>
      <MagnifyingGlass aria-hidden="true" />
      <input
        type="search"
        aria-label={`搜索${noun}`}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder={`搜索${noun}`}
      />
      {query && (
        <button type="button" onClick={() => onQueryChange('')} aria-label="清除搜索">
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
  const { noun } = search;

  return (
    <TopbarSurface className={styles.header} embedded={embedded}>
      <CommunityTopbarStart activeModule={knowledge ? 'commerce' : 'local'} />
      <ReaderSearch {...search} />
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
        {onOpenDirectory && (
          <button
            type="button"
            className={styles.menu}
            onClick={onOpenDirectory}
            aria-label={`打开${noun}目录`}
            title={`${noun}目录`}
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
