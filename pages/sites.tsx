import { useEffect, useRef, useState } from 'react';
import { PageHeader } from '@/shared/cgp/PageHeader';
import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { directoryHub } from '@/utils/provider-receipts';
import { useSidebarExpanded } from '@/components/Dock/Layout';
import {
  ArrowSquareOut,
  Globe,
  Car,
  HouseLine,
  Mountains,
  ShoppingBag,
  Storefront,
  Truck,
} from '@/components/icons';
import {
  Grid2x2,
  Landmark,
  Briefcase,
  Wallet,
  Sparkles,
} from '@keyline-icons/react';
import WebsiteIcon from '@/components/WebsiteIcon';
import { PillTabs, PillTab } from '@/components/PillTabs';
import Breadcrumbs from '@/components/Dock/Breadcrumbs';
import Card from '@/components/Card';
import Dialog from '@/components/Dialog';
import Button from '@/components/Button';
import EmptyState from '@/components/EmptyState';
import SearchInput from '@/components/SearchInput';
import {
  CgpInput as Input,
  CgpNativeSelect as Select,
} from '@/shared/cgp/controls';
import market from '@/components/MarketPage/index.module.scss';
import d from '@/components/DirectoryPage/index.module.scss';
import styles from '@/styles/sites.module.scss';
type Localized = Record<'cn' | 'tc' | 'en', string>;
type Category = { id: string; title: Localized; subs: Localized[] };
type Site = {
  id: number;
  name: Localized;
  intro: Localized;
  url: string;
  logo: string;
  category: string;
  sub: number;
};
const categoryIcons = {
  public: Landmark,
  home: HouseLine,
  career: Briefcase,
  travel: Car,
  shopping: ShoppingBag,
  parks: Mountains,
  trade: Storefront,
  shipping: Truck,
  business: Wallet,
  tools: Sparkles,
};
type Props = { sites: Site[]; catalog: Category[]; unavailable: boolean };
export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
  res,
}) => {
  const translations = await serverSideTranslations(locale || 'cn', ['common']);
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    const response = await fetch(new URL('/api/sites', directoryHub), {
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    });
    if (!response.ok) throw Error();
    const { sites, catalog } = await response.json();
    return { props: { ...translations, sites, catalog, unavailable: false } };
  } catch {
    res.statusCode = 503;
    return {
      props: { ...translations, sites: [], catalog: [], unavailable: true },
    };
  }
};
export default function Sites({ sites, catalog, unavailable }: Props) {
  const { t } = useTranslation('common'),
    router = useRouter(),
    expanded = useSidebarExpanded();
  const lang =
    router.locale === 'en' || router.locale === 'tc' ? router.locale : 'cn';
  const [query, search] = useState(''),
    [message, say] = useState(''),
    [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const category = catalog.find((c) => c.id === router.query.category);
  const sub =
    category?.subs.findIndex((_, i) => String(i) === router.query.sub) ?? -1;
  const filtered = sites.filter((s) =>
    [s.name[lang], s.url, s.intro[lang]]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const href = (id: string, index = -1) => ({
    pathname: '/sites',
    query: id ? { category: id, ...(index >= 0 ? { sub: index } : {}) } : {},
  });
  const [active, setActive] = useState('');
  const nav = useRef<HTMLDivElement>(null);
  const target = category?.id || '';
  const [activeMerchant, setActiveMerchant] = useState(-1);
  const merchantNav = useRef<HTMLDivElement>(null);
  const [jump, requestJump] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)')
        .matches
        ? ('auto' as const)
        : ('smooth' as const);
      const section = document.getElementById('sites-' + target);
      const merchant =
        target === 'shopping' && sub >= 0
          ? document.getElementById('merchant-' + sub)
          : null;
      if (merchant && section) {
        const top =
          merchant.getBoundingClientRect().top +
          window.scrollY -
          parseFloat(getComputedStyle(section).scrollMarginTop) -
          (merchantNav.current?.offsetHeight || 0);
        window.scrollTo({ top, behavior });
      } else if (section) section.scrollIntoView({ behavior, block: 'start' });
      else if (jump) window.scrollTo({ top: 0, behavior });
    });
    return () => cancelAnimationFrame(frame);
  }, [target, sub, jump]);
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-site-group]'),
    );
    const shopping = document.getElementById('sites-shopping');
    const merchants = Array.from(
      document.querySelectorAll<HTMLElement>('[data-merchant]'),
    );
    const sync = () => {
      let id = '';
      for (const section of sections) {
        if (
          section.getBoundingClientRect().top >
          parseFloat(getComputedStyle(section).scrollMarginTop) + 6
        )
          break;
        id = section.dataset.siteGroup || '';
      }
      if (
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 2
      )
        id = sections[sections.length - 1]?.dataset.siteGroup || id;
      setActive(id);
      let current = -1;
      if (id === 'shopping' && shopping && merchantNav.current) {
        const top =
          parseFloat(getComputedStyle(shopping).scrollMarginTop) +
          merchantNav.current.offsetHeight +
          6;
        for (const m of merchants) {
          if (m.getBoundingClientRect().top > top) break;
          current = Number(m.dataset.merchant);
        }
      }
      setActiveMerchant(current);
    };
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [query, sub, target, catalog]);
  useEffect(() => {
    const rail = nav.current;
    const current = rail?.querySelector<HTMLElement>('[aria-current]');
    if (!rail || !current || rail.scrollWidth <= rail.clientWidth) return;
    const offset =
      current.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    if (offset < 0 || offset + current.offsetWidth > rail.clientWidth)
      rail.scrollLeft += offset - (rail.clientWidth - current.offsetWidth) / 2;
  }, [active]);
  useEffect(() => {
    const rail =
      merchantNav.current?.querySelector<HTMLElement>('[role=tablist]');
    const item = rail?.querySelector<HTMLElement>('[aria-selected=true]');
    if (rail && item && rail.scrollWidth > rail.clientWidth)
      rail.scrollLeft +=
        item.getBoundingClientRect().left -
        rail.getBoundingClientRect().left -
        (rail.clientWidth - item.offsetWidth) / 2;
  }, [activeMerchant]);
  const groups = catalog
    .map((c) => ({ c, items: filtered.filter((s) => s.category === c.id) }))
    .filter((g) => g.items.length);
  const renderGrid = (rows: Site[]) => (
    <div className={styles.grid}>
      {rows.map((s) => (
        <a
          key={s.id}
          target="_blank"
          rel="noopener noreferrer"
          href={s.url}
          title={t('在新窗口打开')}
        >
          <Card className={styles.site}>
            <WebsiteIcon url={s.url} logo={s.logo} />
            <div>
              <strong>{s.name[lang]}</strong>
              <p>{s.intro[lang]}</p>
            </div>
            <ArrowSquareOut size={16} aria-hidden />
          </Card>
        </a>
      ))}
    </div>
  );
  const success = message === '网站已提交，审核通过后展示。';
  return (
    <div className={market.shell}>
      <Head>
        <title>{t('网址导航')} · CityGuidePro</title>
        <meta
          key="description"
          name="description"
          content={t('按分类查找加拿大生活、跨境电商和实用工具网站。')}
        />
      </Head>
      <main
        className={[
          market.main,
          d.directory,
          expanded ? '' : market.mainCollapsed + ' ' + d.collapsed,
        ].join(' ')}
      >
        <div className={'community-content ' + d.content}>
          <div className={styles.crumbs}>
            <Breadcrumbs />
          </div>
          <PageHeader className={d.heading} title={t('网址导航')}
            description={t('按分类查找加拿大生活、跨境电商和实用工具网站。')} />
          {!unavailable && (
            <>
              <div className={d.categoryRail}>
                <div
                  ref={nav}
                  role="group"
                  aria-label={t('网站分类')}
                  className={`${market.categoryIcons} ${d.categories}`}
                >
                  {[undefined, ...catalog].map((c) => {
                    const count = c
                      ? sites.filter((s) => s.category === c.id).length
                      : sites.length;
                    if (c && !count) return null;
                    const Icon = c
                      ? categoryIcons[c.id as keyof typeof categoryIcons] ??
                        Globe
                      : Grid2x2;
                    return (
                      <Link
                        key={c?.id || 'all'}
                        shallow
                        scroll={false}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)
                            return;
                          search('');
                          if (target === (c?.id || '') && sub === -1)
                            requestJump((n) => n + 1);
                          if (!c)
                            window.scrollTo({
                              top: 0,
                              behavior: window.matchMedia(
                                '(prefers-reduced-motion: reduce)',
                              ).matches
                                ? 'auto'
                                : 'smooth',
                            });
                        }}
                        href={href(c?.id || '')}
                        aria-current={
                          (c?.id || '') === active ? 'page' : undefined
                        }
                        className={
                          (c?.id || '') === active ? market.categoryActive : ''
                        }
                      >
                        <Icon size={22} aria-hidden />
                        <span>
                          {c?.title[lang] || t('全部')}
                          <span className={d.categoryCount}> ({count})</span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
                <div className={d.submit}>
                  <Card className={d.application}>
                    <Button
                      fullWidth
                      onClick={() => {
                        say('');
                        dialog.current?.showModal();
                      }}
                    >
                      {t('申请收录网站')}
                    </Button>
                  </Card>
                </div>
              </div>
              <div className={d.filters}>
                <SearchInput
                  value={query}
                  onChange={(value) => {
                    search(value);
                  }}
                  placeholder={t('搜索网站名称、网址或简介')}
                  aria-label={t('搜索网站名称、网址或简介')}
                />
              </div>
            </>
          )}
          {!filtered.length ? (
            <EmptyState
              title={t(
                unavailable
                  ? '网站目录暂时不可用'
                  : sites.length
                  ? '没有符合条件的网站'
                  : '暂无收录网站',
              )}
            />
          ) : (
            <div className={styles.groups}>
              {groups.map(({ c, items }) => {
                const shopping = c.id === 'shopping';
                const selected = !query && target === c.id ? sub : -1;
                const shown =
                  shopping || selected < 0
                    ? items
                    : items.filter((s) => s.sub === selected);
                return (
                  <section
                    key={c.id}
                    id={'sites-' + c.id}
                    data-site-group={c.id}
                    className={styles.group}
                  >
                    <h2>{c.title[lang]}</h2>
                    {!query && (
                      <div
                        ref={shopping ? merchantNav : undefined}
                        className={shopping ? styles.merchantNav : undefined}
                      >
                        <PillTabs label={c.title[lang] + ' · ' + t('二级分类')}>
                          {[undefined, ...c.subs].map((label, i) => (
                            <PillTab
                              key={i}
                              active={
                                (shopping ? activeMerchant : selected) === i - 1
                              }
                              onClick={() => {
                                if (target === c.id && sub === i - 1)
                                  requestJump((n) => n + 1);
                                else
                                  void router.push(
                                    href(c.id, i - 1),
                                    undefined,
                                    {
                                      shallow: true,
                                      scroll: false,
                                    },
                                  );
                              }}
                            >
                              {label?.[lang] || t('全部')}
                            </PillTab>
                          ))}
                        </PillTabs>
                      </div>
                    )}
                    {!shown.length ? (
                      <EmptyState compact title={t('没有符合条件的网站')} />
                    ) : shopping ? (
                      c.subs.map((label, index) => {
                        const rows = items.filter((s) => s.sub === index);
                        return rows.length ? (
                          <section
                            className={styles.merchants}
                            key={index}
                            id={'merchant-' + index}
                            data-merchant={index}
                          >
                            <h3>{label[lang]}</h3>
                            {renderGrid(rows)}
                          </section>
                        ) : null;
                      })
                    ) : (
                      renderGrid(shown)
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Dialog ref={dialog} aria-label={t('推荐网站')}>
        <form
          className={styles.form}
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget,
              f = new FormData(form),
              [category, sub] = String(f.get('group')).split('/');
            setBusy(true);
            say('');
            try {
              const r = await fetch('/api/site-submit/', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'x-site-submission': '1',
                },
                body: JSON.stringify({
                  url: f.get('url'),
                  name: { [lang]: f.get('name') },
                  intro: { [lang]: f.get('intro') },
                  category,
                  sub,
                  lang,
                }),
              });
              if (r.ok) form.reset();
              say(
                r.ok
                  ? '网站已提交，审核通过后展示。'
                  : r.status === 409
                  ? '该网址已收录或正在审核。'
                  : r.status === 400
                  ? '请检查网站信息和链接。'
                  : r.status === 429
                  ? '提交过于频繁，请稍后再试。'
                  : '网站目录暂时不可用',
              );
            } catch {
              say('网站目录暂时不可用');
            } finally {
              setBusy(false);
            }
          }}
        >
          <strong>{t('推荐网站')}</strong>
          {!success && (
            <>
              <label>
                {t('网站名称')}
                <Input name="name" maxLength={80} required />
              </label>
              <label>
                {t('网站链接')}
                <Input
                  name="url"
                  type="url"
                  placeholder="https://"
                  required
                  maxLength={1024}
                />
              </label>
              <label>
                {t('网站分类')}
                <Select
                  name="group"
                  required
                  key={category?.id}
                  defaultValue={
                    (category?.id || catalog[0]?.id) + '/' + Math.max(0, sub)
                  }
                >
                  {catalog.map((c) => (
                    <optgroup key={c.id} label={c.title[lang]}>
                      {c.subs.map((s, i) => (
                        <option key={i} value={c.id + '/' + i}>
                          {s[lang]}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </Select>
              </label>
              <label>
                {t('一句话简介')}
                <Input name="intro" required maxLength={180} />
              </label>
              <Button type="submit" loading={busy} disabled={busy}>
                {t('提交审核')}
              </Button>
            </>
          )}
          {message && <p role="status">{t(message)}</p>}
          <Button type="button" light onClick={() => dialog.current?.close()}>
            {t('关闭')}
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
