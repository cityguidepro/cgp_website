import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { useAtomValue } from 'jotai';
import { userAtom } from '@/utils/store';
import { accountLink } from '@/utils/account-navigation';
import {
  communityModuleFor,
  communityModules,
} from '@/utils/community-navigation';
import {
  HouseLine,
  BookmarkSimple,
  UserCircle,
  List,
  Plus,
  X,
} from '@/components/icons';
import { article } from '@api';
import useSavedResorts from '@/hooks/useSavedResorts';
import styles from './BottomNav.module.scss';

const Channels = createContext<() => void>(() => {});
export const useChannels = () => useContext(Channels);

function Favorites({ loggedIn }: { loggedIn: boolean }) {
  const { t } = useTranslation('common');
  const router = useRouter();
  const { saved } = useSavedResorts();
  const [items, setItems] = useState<API.TArticle[]>();
  const [error, setError] = useState(false);
  const [resorts, setResorts] = useState<
    { id: number; slug: string; name: string }[]
  >([]);
  const [resortError, setResortError] = useState(false);
  useEffect(() => {
    if (!loggedIn) return;
    let current = true;
    article
      .getArticleList({ favorites: 1, limit: 50 })
      .then((r) => {
        if (!current) return;
        if (r.code === 0 && r.data.favorites) setItems(r.data.article_list);
        else setError(true);
      })
      .catch(() => {
        if (current) setError(true);
      });
    return () => {
      current = false;
    };
  }, [loggedIn]);
  const hasSaved = saved.length > 0;
  useEffect(() => {
    if (!hasSaved) return;
    const controller = new AbortController();
    fetch('/api/saved-resorts', { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error('Catalog unavailable');
        return r.json();
      })
      .then(setResorts)
      .catch(() => {
        if (!controller.signal.aborted) setResortError(true);
      });
    return () => controller.abort();
  }, [hasSaved]);
  return (
    <section className={styles.saved}>
      <h2>{t('收藏')}</h2>
      {resorts
        .filter((r) => saved.includes(r.id))
        .map((r) => (
          <Link key={r.slug} target="_blank" rel="noopener noreferrer" href={'/ski-guide/resorts/' + r.slug}>
            {r.name}
          </Link>
        ))}
      {resortError && <p>{t('加载失败')}</p>}
      {!loggedIn ? (
        <Link href={accountLink(false, router.asPath)}>
          {t('登录查看账号收藏')}
        </Link>
      ) : error ? (
        <p>{t('加载失败')}</p>
      ) : !items ? (
        <p>{t('加载中')}</p>
      ) : items.length ? (
        items.map((item) => (
          <Link
            key={item.id}
            href={
              '/' +
              ({ market: 'market', pal: 'pal', property: 'real-estate' }[
                String(item.content_kind)
              ] || 'post') +
              '/' +
              item.id
            }
          >
            {item.article_title}
          </Link>
        ))
      ) : (
        <p>{t('暂无收藏帖子')}</p>
      )}
    </section>
  );
}

export default function BottomNav({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { t } = useTranslation('common');
  const user = useAtomValue(userAtom);
  const directory = useRef<HTMLDialogElement>(null);
  const favorites = useRef<HTMLDialogElement>(null);
  const [showSaved, setShowSaved] = useState(false);
  const path = router.pathname;
  const commerce =
    communityModuleFor(path) === 'commerce' ||
    (path === '/[user]' && router.query.section === 'commerce');
  const visible =
    (path.startsWith("/camping-guide") && (router.query.parts?.length ?? 0) < 2) ||
    /^\/(explore|news|commerce-news|pal|market|directory|sites|real-estate|ski-guide|local-service|\[user\])$/.test(
      path,
    ) ||
    /^\/(docs|knowledge)(\/|$)/.test(path) ||
    /^\/(ski-guide|real-estate|local-service)\/[^/\[]+$/.test(path);
  useEffect(() => {
    directory.current?.close();
    favorites.current?.close();
    setShowSaved(false);
  }, [router.asPath]);
  const handle = user?.domain || user?.nickname;
  const profile = !handle
    ? '/dock/settings/profile'
    : '/' + encodeURIComponent(handle) + (commerce ? '?section=commerce' : '');
  return (
    <Channels.Provider value={() => directory.current?.showModal()}>
      {children}
      {visible && (
        <>
          <nav className={styles.bar} aria-label={t('底部导航')}>
            {commerce ? (
              communityModules.commerce.entries.map(([href, label, Icon]) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={path.startsWith(href) ? 'page' : undefined}
                >
                  <Icon size={23} />
                  {t(
                    label === '服务商目录'
                      ? '服务商'
                      : label === '知识中心'
                      ? '知识'
                      : label,
                  )}
                </Link>
              ))
            ) : (
              <>
                <Link
                  href="/explore"
                  aria-current={path === '/explore' ? 'page' : undefined}
                >
                  <HouseLine size={23} />
                  {t('首页')}
                </Link>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => directory.current?.showModal()}
                  data-active={path !== '/explore' && path !== '/[user]'}
                >
                  <List size={23} />
                  {t('频道')}
                </button>
                <Link className={styles.publish} href={communityModuleFor(router.pathname) === 'commerce'
                  ? '/demands/create' : '/dock/publications/edit'}>
                  <span>
                    <Plus size={22} />
                  </span>
                  {t('发布')}
                </Link>
              </>
            )}
            <button
              type="button"
              aria-haspopup="dialog"
              data-active={showSaved}
              onClick={() => {
                setShowSaved(true);
                favorites.current?.showModal();
              }}
            >
              <BookmarkSimple size={23} />
              {t('收藏')}
            </button>
            <Link
              href={accountLink(!!user?.id, profile)}
              aria-current={path === '/[user]' ? 'page' : undefined}
            >
              <UserCircle size={23} />
              {t('我的')}
            </Link>
          </nav>
          <div className={styles.spacer} />
          <dialog
            className={styles.directory}
            ref={favorites}
            aria-label={t('收藏')}
            onClose={() => setShowSaved(false)}
            onClick={(e) => {
              if (e.target === e.currentTarget) e.currentTarget.close();
            }}
          >
            <div>
              <button
                type="button"
                aria-label={t('关闭菜单')}
                onClick={() => favorites.current?.close()}
              >
                <X size={22} />
              </button>
              {showSaved && <Favorites key={user?.id} loggedIn={!!user?.id} />}
            </div>
          </dialog>
          <dialog
            className={styles.directory}
            ref={directory}
            aria-label={t('全部')}
            onClick={(e) => {
              if (e.target === e.currentTarget) e.currentTarget.close();
            }}
          >
            <div>
              <button
                type="button"
                aria-label={t('关闭菜单')}
                onClick={() => directory.current?.close()}
              >
                <X size={22} />
              </button>
              {Object.values(communityModules).map((group) => (
                <section key={group.label}>
                  <h2>{t(group.label)}</h2>
                  {group.entries.map(([href, label, Icon]) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => directory.current?.close()}
                    >
                      <Icon size={20} aria-hidden />
                      {t(label)}
                    </Link>
                  ))}
                </section>
              ))}
            </div>
          </dialog>
        </>
      )}
    </Channels.Provider>
  );
}
