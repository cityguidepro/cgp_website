import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { useState, useEffect } from 'react';
import DockLayout from '@/components/Dock/Layout';
import { PostCard } from '@/components/LoggedInHome';
import EmptyState from '@/components/EmptyState';
import { Button } from '@/shared/cgp/Button';
import { CgpChoice } from '@/shared/cgp/controls';
import { parseProfile, ImportForm, ScopeSelect, scopeLabel } from './ImportForm';
import { guest } from '@/utils/guest';
import s from './index.module.scss';

type Data = {
  postLimit?: number;
  publicProfile?: boolean;
  profileId?: number;
  ready?: boolean;
  jobId?: string;
  status?: string;
  error?: string;
  coverage?: string;
  found?: number;
  counts?: Record<string, number>;
  profile?: {
    displayName: string;
    redId?: string;
    avatarUrl?: string;
    profileUrl: string;
    bio?: string;
  };
  lastSuccess?: number;
  posts?: { id: string; title: string; description: string }[];
};
const home = '/import/xiaohongshu';
const active = ['checking', 'pending', 'syncing', 'resolving'];
const labels: Record<string, string> = {
  awaiting_authorization: 'awaiting',
  up_to_date: 'latest',
};
function errorKey(e: unknown) {
  const code = e instanceof Error ? e.message : '';
  return (
    (
      {
        '403': 'private',
        '404': 'private',
        '429': 'limited',
        '422': 'invalid',
        PROFILE_URL_REQUIRED: 'urlRequired',
      } as Record<string, string>
    )[code] || 'offline'
  );
}
export default function XhsPage() {
  const router = useRouter();
  const { t } = useTranslation('common');
  const w = t('xhs', {
    returnObjects: true,
    lng: router.locale,
  }) as unknown as Record<string, string>;
  const entry = router.pathname === home,
    profile = router.pathname.startsWith('/profile/');
  const id = String(router.query.id || '');
  type Submission = {source:string;limit:number;time:number;job:string};
  const storageKey='cgp.xhs.submissions.v1';
  const [history,remember]=useState<Submission[]>([]);
  const [selected,fill]=useState<Submission>();
  const [storageError,warn]=useState(false);
  function readHistory(): Submission[] {
    try {
      const rows=JSON.parse(localStorage.getItem(storageKey)||'[]');
      return rows.filter((r:Submission)=>r && typeof r.source==='string' && r.source && parseProfile(r.source)===r.source &&
        [0,10,20,50].includes(r.limit) && Number.isSafeInteger(r.time) && typeof r.job==='string' && /^[a-f0-9]{32}$/.test(r.job));
    } catch { return []; }
  }
  useEffect(()=>{
    if(!entry)return;
    const refresh=()=>remember(readHistory());
    refresh();
    window.addEventListener('storage',refresh);
    return ()=>window.removeEventListener('storage',refresh);
  },[entry]);
  function save(rows:Submission[]){
    remember(rows);
    try {
      if(rows.length)localStorage.setItem(storageKey,JSON.stringify(rows));
      else localStorage.removeItem(storageKey);
      warn(false);
    }catch{warn(true);}
  }
  const [limit, setLimit] = useState(10);
  const [data, set] = useState<Data>();
  const [error, fail] = useState('');
  const [busy, lock] = useState(false);
  const [consent, accept] = useState(false);
  const [revision, reload] = useState(0);
  useEffect(() => {
    let alive = true,
      timer: ReturnType<typeof setTimeout>;
    set(undefined);
    fail('');
    accept(false);
    async function load() {
      if (!entry && !(profile ? /^[1-9]\d*$/ : /^[a-f0-9]{32}$/).test(id)) {
        fail('private');
        return;
      }
      try {
        const d: Data = await (entry
          ? guest('sync_health')
          : profile
          ? guest('sync_profile', { profileId: id })
          : guest('sync_status', { jobId: id }));
        if (!alive) return;
        set(d);
        if (profile) setLimit(d.postLimit ?? 10);
        if (
          active.includes(d.status || '') ||
          ['awaiting_authorization','awaiting_collection'].includes(d.status || '') ||
          (entry && !d.ready)
        )
          timer = setTimeout(
            load,
            ['awaiting_authorization','awaiting_collection'].includes(d.status || '') || entry ? 15000 : 4000,
          );
      } catch (e) {
        if (alive) fail(errorKey(e));
      }
    }
    void load();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [entry, profile, id, revision]);
  async function send(action: string, fields: Record<string, unknown>) {
    if (busy) return;
    lock(true);
    fail('');
    try {
      const d: Data = await guest(action, {
        ...fields,
        termsVersion: 'v1',
        authorizationConfirmed: true,
      });
      if(d.jobId && action==='sync_submit'){
        const row={source:parseProfile(String(fields.source)),limit:Number(fields.postLimit),time:Date.now(),job:d.jobId};
        save([row,...readHistory().filter(item=>item.job!==row.job)]);
      }
      if (d.jobId) await router.push('/import/tasks/' + d.jobId);
      else fail(['awaiting_authorization','awaiting_collection'].includes(d.status || '') ? (d.status === 'awaiting_collection' ? 'queuedHelp' : 'awaiting') : 'running');
    } catch (e) {
      fail(errorKey(e));
    } finally {
      lock(false);
    }
  }
  const title = entry ? w.intro : profile ? w.profile : w.task;
  const status = data?.status || '';
  const author = data?.profile;
  const counts = data?.counts;
  const posts = data?.posts || [];
  return (
    <DockLayout>
      <Head>
        <title>{title} · CityGuidePro</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="description" content={entry ? w.lead : title} />
      </Head>
      <section className={s.wrap + ' ' + (profile ? s.wide : '')}>
        <header>
          <h1>{title}</h1>
          {entry && <p>{w.lead}</p>}
        </header>
        {error && (
          <div className={s.actions} role="alert">
            {w[error]}
            <Button variant="secondary" onClick={() => reload((n) => n + 1)}>
              {w.reload}
            </Button>
          </div>
        )}
        {!data && !error && <p role="status">{w.loading}</p>}
        {entry ? (
          <>
            <div className={s.panel}>
              <p>{w.publicMode}</p>
              <ImportForm key={selected?.time} initial={selected}
                text={w}
                unavailable={!data?.ready || busy}
                onImport={(source, postLimit) =>
                  send('sync_submit', { source, postLimit })
                }
              />
            </div>
            <p role="status">
              {data?.ready === false ? w.offline : w.privateOnly}
            </p>
            {storageError && <p role="alert">{w.storageError}</p>}
            {history.length>0 && <section className={s.panel}>
              <h2>{w.history}</h2>
              <p>{w.localHistory}</p>
              {history.map(row=><article key={row.job} style={{overflowWrap:'anywhere',display:'grid',gap:8}}>
                <strong>{row.source}</strong>
                <span>{new Date(row.time).toLocaleString(router.locale==='en'?'en-CA':router.locale==='tc'?'zh-TW':'zh-CN')} · {scopeLabel(w,row.limit)}</span>
                <div style={{display:'flex',alignItems:'center',flexWrap:'wrap',gap:12}}>
                  <Link href={'/import/tasks/'+row.job}>{w.taskLink}</Link>
                  <Button variant="secondary" disabled={busy} onClick={()=>{fill({...row,time:Date.now()});accept(false);window.scrollTo(0,0)}}>{w.fill}</Button>
                </div>
              </article>)}
              <Button variant="secondary" onClick={()=>{if(window.confirm(w.clearConfirm)){save([]);fill(undefined)}}}>{w.clearLocal}</Button>
            </section>}
          </>
        ) : (
          data && (
            <>
              <div className={s.panel}>
                {author && (
                  <>
                    <div className={s.row}>
                      {author.avatarUrl && (
                        <img
                          referrerPolicy="no-referrer"
                          alt=""
                          src={author.avatarUrl}
                        />
                      )}
                      <div>
                        <h2>{author.displayName}</h2>
                        <p>
                          {w.source} · {w.external} {author.redId}
                        </p>
                      </div>
                    </div>
                    {author.bio && <p>{author.bio}</p>}
                    <a
                      href={author.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {w.original}
                    </a>
                  </>
                )}
                {profile ? (
                  <>
                    <strong>
                      {w.public} · {posts.length}
                    </strong>
                    {data.lastSuccess && (
                      <p>
                        {w.last} ·{' '}
                        {new Date(data.lastSuccess * 1000).toLocaleString()}
                      </p>
                    )}
                    <ScopeSelect text={w} value={limit} change={setLimit} />
                    <CgpChoice
                      type="checkbox"
                      label={w.consent}
                      checked={consent}
                      onChange={(e) => accept(e.target.checked)}
                    />
                    <Button
                      disabled={!consent || busy}
                      onClick={() =>
                        void send('sync_refresh', {
                          profileId: id,
                          postLimit: limit,
                        })
                      }
                    >
                      {w.refresh}
                    </Button>
                  </>
                ) : (
                  <>
                    <p>
                      {w.scope} · {scopeLabel(w, data.postLimit ?? 0)}
                    </p>
                    <h2 role="status">
                      {data.coverage === 'limited'
                        ? w.scopeDone
                        : w[labels[status] || status] || w.unknown}
                    </h2>
                    {active.includes(status) && (
                      <progress aria-label={w[status]} />
                    )}
                    {status === 'awaiting_collection' && <p>{w.queuedHelp}</p>}
                    {counts && status !== 'awaiting_collection' && (
                      <dl className={s.metrics}>
                        {Object.entries({
                          found: data.found,
                          syncedCount: counts.added + counts.updated + counts.unchanged,
                          added: counts.added,
                          updated: counts.updated,
                          skipped: counts.unchanged,
                          errors: counts.failed,
                        }).map(([k, n]) => (
                          <div key={k}>
                            <dt>{w[k]}</dt>
                            <dd>{n}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {status === 'partial' && <p>{w.partialInfo}</p>}
                    {status === 'awaiting_authorization' && <Link href={home}>{w.resubmit}</Link>}
                    {data.error && data.error !== 'PARTIAL_COVERAGE' && (
                      <p>{['LOGIN_REQUIRED', 'SOURCE_SESSION_EXPIRED'].includes(data.error) ? w.loginNeeded
                        : ['SOURCE_ACCESS_DENIED', 'RATE_LIMITED'].includes(data.error) ? w.limitedAccess
                        : data.error === 'PUBLIC_UNAVAILABLE' ? w.noPublic
                        : data.error === 'UPSTREAM_UNAVAILABLE' ? w.networkIssue
                        : data.error === 'ITEMS_FAILED' ? w.limit : w.blocked}</p>
                    )}
                    <p>{w.privateOnly}</p>
                    {(status === 'failed' ||
                      (status === 'partial' && !!counts?.failed)) && (
                      <Button
                        disabled={busy}
                        onClick={() => void send('sync_retry', { jobId: id })}
                      >
                        {w.retry}
                      </Button>
                    )}
                    {data.publicProfile ? (
                      <Link href={'/profile/' + data.profileId}>{w.view}</Link>
                    ) : null}
                  </>
                )}
              </div>
              {profile && (
                <div className={s.grid}>
                  {posts.length ? (
                    posts.map((p) => (
                      <PostCard
                        key={p.id}
                        post={{
                          ...p,
                          id: String(p.id),
                          type: 'text',
                          tag: w.source,
                          content: [],
                        }}
                      />
                    ))
                  ) : (
                    <EmptyState title={w.empty} />
                  )}
                </div>
              )}
            </>
          )
        )}
        {!entry && <Link href={home}>{w.another}</Link>}
      </section>
    </DockLayout>
  );
}
