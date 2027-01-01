import { CgpInput, CgpNativeSelect, CgpTextarea } from '@/shared/cgp/controls';
import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
  Article,
  Bell,
  Buildings,
  ChatCircle,
  ChartLineUp,
  Flag,
  LinkSimple,
  Plus,
  ShieldCheck,
  SignOut,
  UsersThree,
} from '@/components/icons';
import ThemeToggle from '@/components/ThemeToggle';
import styles from '@/styles/admin.module.scss';
import { adminSessionToken } from '@/utils/admin-auth';
type View =
  | 'overview'
  | 'users'
  | 'posts'
  | 'learning'
  | 'properties'
  | 'industry'
  | 'comments'
  | 'reports'
  | 'notifications';
type Props = { authenticated: boolean };
type Data = {
  counts: Record<string, number>;
  users: any[];
  posts: any[];
  comments: any[];
  reports: any[];
  notifications: any[];
};
export default function Admin({ authenticated }: Props) {
  const router = useRouter();
  const [auth, setAuth] = useState(authenticated);
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [view, setView] = useState<View>('overview');
  const [data, setData] = useState<Data | null>(null);
  const [notice, setNotice] = useState({
    title: '',
    content: '',
    link: '',
    user_id: '',
  });
  const [noticeState, setNoticeState] = useState('');
  const [industry, setIndustry] = useState({
    title: '',
    summary: '',
    content: '',
    tag: '市场动态',
  });
  const [industryState, setIndustryState] = useState('');
  const [propertyUrl, setPropertyUrl] = useState('');
  const [property, setProperty] = useState<any>(null);
  const [propertyState, setPropertyState] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionState, setActionState] = useState('');
  const load = async () => {
    const r = await fetch('/api/admin/backend');
    if (r.ok) {
      const j = await r.json();
      setData(j.data);
    }
  };
  useEffect(() => {
    if (auth) load();
  }, [auth]);
  useEffect(() => {
    setQuery('');
    setStatusFilter('all');
    setActionState('');
  }, [view]);
  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    if (r.ok) {
      setAuth(true);
      router.replace('/admin');
    } else setError('管理员账号或密码不正确');
  };
  const act = async (
    type: string,
    id: number,
    status: string | number,
    note = '',
    extra: Record<string, unknown> = {},
  ) => {
    setActionState('正在处理…');
    const response = await fetch('/api/admin/backend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, id, status, note, ...extra }),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.code !== 0) {
      setActionState(result?.msg || '操作失败，请稍后重试');
      return;
    }
    setActionState('操作成功');
    await load();
  };
  if (!auth)
    return (
      <main className={styles.loginPage}>
        <Link href="/auth" className={styles.backLink}>
          ← 返回用户登录
        </Link>
        <ThemeToggle className={styles.adminLoginTheme} />
        <section className={styles.loginCard}>
          <div className={styles.adminMark}>
            <ShieldCheck size={28} />
          </div>
          <h1>管理后台</h1>
          <p className={styles.loginIntro}>
            使用生产环境配置的管理员凭据登录。
          </p>
          <form onSubmit={login}>
            <label>
              管理员账号
              <CgpInput
                required
                value={credentials.username}
                onChange={(e) =>
                  setCredentials({ ...credentials, username: e.target.value })
                }
              />
            </label>
            <label>
              密码
              <CgpInput
                required
                type="password"
                value={credentials.password}
                onChange={(e) =>
                  setCredentials({ ...credentials, password: e.target.value })
                }
              />
            </label>
            {error && <p className={styles.loginError}>{error}</p>}
            <button>登录管理后台</button>
          </form>
        </section>
      </main>
    );
  const sendNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setNoticeState('正在发送…');
    const response = await fetch('/api/admin/backend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'system_notification',
        ...notice,
        user_id: notice.user_id ? Number(notice.user_id) : 0,
      }),
    });
    const result = await response.json();
    if (response.ok && result.code === 0) {
      setNoticeState(`已发送给 ${result.data.sent} 名用户`);
      setNotice({ title: '', content: '', link: '', user_id: '' });
      await load();
    } else setNoticeState(result.msg || '发送失败');
  };
  const importProperty = async () => {
    setPropertyState('正在读取来源页面…');
    const response = await fetch('/api/admin/property-import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: propertyUrl }),
    });
    const result = await response.json();
    if (response.ok) {
      setProperty(result.data);
      setPropertyState('已读取，请确认信息后新增');
    } else setPropertyState(result.message || '读取失败');
  };
  const createProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setPropertyState('正在写入数据库…');
    const response = await fetch('/api/admin/backend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'property_create',
        title: property.title,
        address: property.address,
        price: property.price,
        description: property.description,
        mls: property.mls,
        property_details: property,
      }),
    });
    const result = await response.json();
    if (response.ok && result.code === 0) {
      setPropertyState(`新增成功，房源 ID：${result.data.article_id}`);
      setProperty(null);
      setPropertyUrl('');
      await load();
    } else setPropertyState(result.msg || '新增失败');
  };
  const publishIndustry = async (e: React.FormEvent) => {
    e.preventDefault();
    setIndustryState('正在发布…');
    const response = await fetch('/api/admin/backend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'industry_create', ...industry }),
    });
    const result = await response.json();
    if (response.ok && result.code === 0) {
      setIndustryState(`发布成功，文章 ID：${result.data.article_id}`);
      setIndustry({ title: '', summary: '', content: '', tag: '市场动态' });
      await load();
    } else setIndustryState(result.msg || '发布失败');
  };
  const nav = [
    ['overview', '数据概览', <ChartLineUp key="overview" />],
    ['users', '用户管理', <UsersThree key="users" />],
    ['learning', '学习资料', <Article key="learning" />],
    ['posts', '帖子管理', <Article key="posts" />],
    ['properties', '房源管理', <Buildings key="properties" />],
    ['industry', '地产行业', <Article key="industry" />],
    ['comments', '评论管理', <ChatCircle key="comments" />],
    ['reports', '举报审核', <Flag key="reports" />],
    ['notifications', '系统通知', <Bell key="notifications" />],
  ] as const;
  const posts =
    view === 'properties'
      ? data?.posts.filter((p) => p.content_kind === 'property')
      : data?.posts;
  const matchesQuery = (item: any) =>
    !query.trim() ||
    JSON.stringify(item).toLowerCase().includes(query.trim().toLowerCase());
  const visibleUsers = data?.users.filter(
    (u) =>
      matchesQuery(u) &&
      (statusFilter === 'all' ||
        (statusFilter === 'active' ? u.user_status === 1 : u.user_status !== 1)),
  );
  const visiblePosts = posts?.filter(
    (p) =>
      matchesQuery(p) &&
      (statusFilter === 'all' ||
        (statusFilter === 'active' ? p.post_status === 1 : p.post_status !== 1)),
  );
  const visibleComments = data?.comments.filter(
    (c) =>
      matchesQuery(c) &&
      (statusFilter === 'all' ||
        (statusFilter === 'active' ? c.status === 1 : c.status !== 1)),
  );
  const visibleReports = data?.reports.filter(
    (r) =>
      matchesQuery(r) &&
      (statusFilter === 'all' || r.status === statusFilter),
  );
  const postHref = (post: any) => {
    if (post.content_kind === 'property') return `/real-estate/${post.id}`;
    if (post.content_kind === 'pal') return `/pal/${post.id}`;
    if (post.content_kind === 'market') return `/market/${post.id}`;
    if (post.content_kind === 'industry') return `/real-estate/industry/${post.id}`;
    return `/post/${post.id}`;
  };
  const formatDate = (timestamp: number) =>
    timestamp
      ? new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(timestamp * 1000))
      : '—';
  return (
    <div className={styles.adminShell}>
      <Head>
        <title>管理后台 · CityGuidePro</title>
      </Head>
      <aside className={styles.sidebar}>
        <Link href="/explore" className={styles.brand}>
          <span>CGP</span>
          <strong>管理后台</strong>
        </Link>
        <nav>
          {nav.map(([id, label, icon]) => (
            <button
              key={id}
              className={view === id ? styles.activeNav : ''}
              onClick={() => setView(id)}
            >
              {icon}
              {label}
            </button>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          <Link href="/explore">返回网站</Link>
          <button
            onClick={async () => {
              await fetch('/api/admin/logout', { method: 'POST' });
              setAuth(false);
            }}
          >
            <SignOut />
            退出
          </button>
        </div>
      </aside>
      <main className={styles.workspace}>
        <header className={styles.topbar}>
          <div>
            <p>CityGuidePro Admin</p>
            <h1>{nav.find((n) => n[0] === view)?.[1]}</h1>
          </div>
          <ThemeToggle />
        </header>
        <section className={styles.content}>
          {!data ? (
            <p>正在读取数据库…</p>
          ) : view === 'overview' ? (
            <div className={styles.stats}>
              {Object.entries(data.counts).map(([k, v]) => (
                <article key={k}>
                  <span>
                    <ChartLineUp />
                  </span>
                  <p>
                    {{
                      users: '用户',
                      posts: '帖子',
                      comments: '评论',
                      reports: '待处理举报',
                      properties: '房源',
                      notifications: '系统通知',
                    }[k as keyof typeof data.counts] || k}
                  </p>
                  <strong>{v}</strong>
                </article>
              ))}
            </div>
          ) : view === 'industry' ? (
            <div className={styles.panel}>
              <div className={styles.panelHeading}><div><h2>发布地产行业文章</h2><p>内容将以管理员身份发布到地产行业频道</p></div></div>
              <form className={styles.noticeForm} onSubmit={publishIndustry}>
                <label>文章标题<CgpInput required maxLength={200} value={industry.title} onChange={(e) => setIndustry({...industry,title:e.target.value})}/></label>
                <label>摘要<CgpTextarea rows={3} maxLength={500} value={industry.summary} onChange={(e) => setIndustry({...industry,summary:e.target.value})}/></label>
                <label>正文<CgpTextarea required rows={12} value={industry.content} onChange={(e) => setIndustry({...industry,content:e.target.value})}/></label>
                <label>栏目<CgpNativeSelect value={industry.tag} onChange={(e) => setIndustry({...industry,tag:e.target.value})}><option>市场动态</option><option>政策法规</option><option>交易数据</option><option>行业观点</option></CgpNativeSelect></label>
                <footer><span>{industryState}</span><button type="submit"><Article/>发布文章</button></footer>
              </form>
            </div>
          ) : view === 'notifications' ? (
            <div className={styles.propertyWorkspace}>
            <div className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>发布系统通知</h2>
                  <p>留空用户 ID 将发送给所有正常用户</p>
                </div>
              </div>
              <form className={styles.noticeForm} onSubmit={sendNotice}>
                <label>
                  通知标题
                  <CgpInput
                    required
                    maxLength={160}
                    value={notice.title}
                    onChange={(e) =>
                      setNotice({ ...notice, title: e.target.value })
                    }
                    placeholder="例如：社区功能更新"
                  />
                </label>
                <label>
                  通知内容
                  <CgpTextarea
                    required
                    maxLength={500}
                    rows={5}
                    value={notice.content}
                    onChange={(e) =>
                      setNotice({ ...notice, content: e.target.value })
                    }
                    placeholder="说明更新、审核结果或系统维护信息"
                  />
                </label>
                <div>
                  <label>
                    跳转链接（可选）
                    <CgpInput
                      maxLength={255}
                      value={notice.link}
                      onChange={(e) =>
                        setNotice({ ...notice, link: e.target.value })
                      }
                      placeholder="/explore"
                    />
                  </label>
                  <label>
                    指定用户 ID（可选）
                    <CgpInput
                      type="number"
                      min="1"
                      value={notice.user_id}
                      onChange={(e) =>
                        setNotice({ ...notice, user_id: e.target.value })
                      }
                      placeholder="全部用户"
                    />
                  </label>
                </div>
                <footer>
                  <span>{noticeState}</span>
                  <button type="submit">
                    <Bell />
                    发送通知
                  </button>
                </footer>
              </form>
            </div>
            <div className={styles.panel}>
              <div className={styles.panelHeading}>
                <div><h2>发送记录</h2><p>最近 100 条系统通知及阅读状态</p></div>
              </div>
              <div className={styles.tableWrap}>
                <table><thead><tr><th>ID</th><th>通知</th><th>接收用户</th><th>状态</th></tr></thead><tbody>
                  {data.notifications?.map((n) => (
                    <tr key={n.id}><td>{n.id}</td><td><strong>{n.title}</strong><br />{n.content}</td><td>{n.nickname || `用户 #${n.user_id}`}</td><td>{n.is_read ? '已读' : '未读'}</td></tr>
                  ))}
                  {!data.notifications?.length && <tr><td colSpan={4} className={styles.emptyCell}>暂无通知记录</td></tr>}
                </tbody></table>
              </div>
            </div>
            </div>
          ) : view === 'properties' ? (
            <div className={styles.propertyWorkspace}>
              <div className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div>
                    <h2>新增房产</h2>
                    <p>从 Realtylink 链接读取公开信息，确认后写入房源数据库</p>
                  </div>
                </div>
                <div className={styles.importBar}>
                  <label>
                    房源链接
                    <CgpInput
                      type="url"
                      value={propertyUrl}
                      onChange={(e) => setPropertyUrl(e.target.value)}
                      placeholder="https://realtylink.org/en/house…"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={importProperty}
                    disabled={!propertyUrl}
                  >
                    <LinkSimple />
                    读取并填充
                  </button>
                </div>
                {property && (
                  <form
                    className={styles.propertyForm}
                    onSubmit={createProperty}
                  >
                    <div className={styles.propertyPreview}>
                      {property.images?.[0] && (
                        <img src={property.images[0]} alt="房源预览" />
                      )}
                      <span>
                        {property.images?.length || 0} 张来源图片 ·{' '}
                        {property.source_name}
                      </span>
                    </div>
                    <div className={styles.propertyFields}>
                      <label>
                        标题
                        <CgpInput
                          required
                          value={property.title}
                          onChange={(e) =>
                            setProperty({ ...property, title: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        地址
                        <CgpInput
                          required
                          value={property.address}
                          onChange={(e) =>
                            setProperty({
                              ...property,
                              address: e.target.value,
                            })
                          }
                        />
                      </label>
                      <div>
                        <label>
                          售价（CAD）
                          <CgpInput
                            required
                            value={property.price}
                            onChange={(e) =>
                              setProperty({
                                ...property,
                                price: e.target.value,
                              })
                            }
                          />
                        </label>
                        <label>
                          MLS 编号
                          <CgpInput
                            value={property.mls}
                            onChange={(e) =>
                              setProperty({ ...property, mls: e.target.value })
                            }
                          />
                        </label>
                      </div>
                      <label>
                        房源描述
                        <CgpTextarea
                          rows={6}
                          value={property.description}
                          onChange={(e) =>
                            setProperty({
                              ...property,
                              description: e.target.value,
                            })
                          }
                        />
                      </label>
                      <div className={styles.factGrid}>
                        {[
                          ['卧室', property.bedrooms],
                          ['浴室', property.bathrooms],
                          ['建造年份', property.year_built],
                          ['室内面积', property.floor_area],
                          ['土地面积', property.lot_size],
                          ['停车位', property.parking_spaces],
                        ].map(([label, value]) => (
                          <span key={label}>
                            <small>{label}</small>
                            <strong>{value || '—'}</strong>
                          </span>
                        ))}
                      </div>
                      <button type="submit" className={styles.createProperty}>
                        <Plus />
                        确认新增房产
                      </button>
                    </div>
                  </form>
                )}
                <p className={styles.propertyState}>{propertyState}</p>
              </div>
              <div className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div>
                    <h2>现有房源</h2>
                    <p>共 {posts?.length || 0} 条</p>
                  </div>
                </div>
                <div className={styles.tableWrap}>
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>内容</th>
                        <th>状态</th>
                        <th>操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {posts?.map((p) => (
                        <tr key={p.id}>
                          <td>{p.id}</td>
                          <td>
                            <strong>{p.article_title}</strong>
                            <br />#{p.tag}
                          </td>
                          <td>{p.post_status === 1 ? '展示中' : '已下架'}</td>
                          <td>
                            <button
                              className={styles.tableAction}
                              onClick={() =>
                                act(
                                  'article',
                                  p.id,
                                  p.post_status === 1 ? 0 : 1,
                                )
                              }
                            >
                              {p.post_status === 1 ? '下架' : '恢复'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>{nav.find((n) => n[0] === view)?.[1]}</h2>
                  <p>操作将直接写入 Laravel 数据库</p>
                </div>
                <div className={styles.adminFilters}>
                  <CgpInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索 ID、标题、用户或内容" />
                  <CgpNativeSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="all">全部状态</option>
                    {view === 'reports' ? <><option value="pending">待审核</option><option value="resolved">已处理</option><option value="rejected">已驳回</option></> : <><option value="active">正常 / 展示中</option><option value="inactive">停用 / 已下架</option></>}
                  </CgpNativeSelect>
                  <button type="button" onClick={load}>刷新</button>
                </div>
              </div>
              {actionState && <p className={styles.actionState}>{actionState}</p>}
              <div className={styles.tableWrap}>
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>内容</th>
                      <th>状态</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {view === 'users' &&
                      visibleUsers?.map((u) => (
                        <tr key={u.id}>
                          <td>{u.id}</td>
                          <td>
                            <strong>{u.nickname}</strong>
                            <br />/{u.domain || '-'} ·{' '}
                            {u.email || u.mobile || '-'}
                          </td>
                          <td>
                            {u.email ? '邮箱已填写' : '未填写邮箱'}
                            <br />
                            {u.user_status === 1 ? '正常' : '停用'}
                          </td>
                          <td>
                            <button
                              className={styles.tableAction}
                              onClick={() =>
                                act('user', u.id, u.user_status === 1 ? 9 : 1)
                              }
                            >
                              {u.user_status === 1 ? '停用' : '恢复'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    {view === 'posts' &&
                      visiblePosts?.map((p) => (
                        <tr key={p.id}>
                          <td>{p.id}</td>
                          <td className={styles.postContentCell}>
                            <strong>{p.article_title || '无标题帖子'}</strong>
                            <p>{p.article_desc || String(p.article_content || '').replace(/<[^>]*>/g, '').slice(0, 180) || '暂无正文内容'}</p>
                            <div className={styles.postMeta}>
                              <span>发布人：{p.nickname || `用户 #${p.user_id}`}</span>
                              <span>{p.primary_category || p.content_kind || '帖子'}{p.secondary_category ? ` / ${p.secondary_category}` : ''}</span>
                              {p.tag && <span>#{p.tag}</span>}
                              <span>{formatDate(p.published_time || p.create_time)}</span>
                            </div>
                            {p.article_content && (
                              <details className={styles.contentDetails}>
                                <summary>展开正文</summary>
                                <div>{String(p.article_content).replace(/<[^>]*>/g, '')}</div>
                              </details>
                            )}
                          </td>
                          <td>{p.post_status === 1 ? '展示中' : '已下架'}</td>
                          <td>
                            <Link className={styles.tableAction} href={postHref(p)} target="_blank">查看</Link>{' '}
                            <button
                              className={styles.tableAction}
                              onClick={() =>
                                act(
                                  'article',
                                  p.id,
                                  p.post_status === 1 ? 0 : 1,
                                )
                              }
                            >
                              {p.post_status === 1 ? '下架' : '恢复'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    {view === 'comments' &&
                      visibleComments?.map((c) => (
                        <tr key={c.id}>
                          <td>{c.id}</td>
                          <td>
                            {c.content}
                            <br />
                            帖子 #{c.article_id} · 用户 #{c.user_id}
                          </td>
                          <td>{c.status === 1 ? '展示中' : '已删除'}</td>
                          <td>
                            <button
                              className={styles.tableAction}
                              onClick={() =>
                                act('comment', c.id, c.status === 1 ? 9 : 1)
                              }
                            >
                              {c.status === 1 ? '删除' : '恢复'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    {view === 'reports' &&
                      visibleReports?.map((r) => (
                        <tr key={r.id}>
                          <td>{r.id}</td>
                          <td>
                            {r.target_type} #{r.target_id}
                            <br />
                            {r.reason} · {r.details}
                          </td>
                          <td>{r.status}</td>
                          <td>
                            {r.status === 'pending' ? (
                              <>
                                <button
                                  className={styles.tableAction}
                                  onClick={() =>
                                    act('report', r.id, 'resolved', '违规内容已处理并下架', { enforce: true })
                                  }
                                >
                                  处理并下架
                                </button>{' '}
                                <button className={styles.tableAction} onClick={() => act('report', r.id, 'resolved', '举报已审核处理')}>仅标记处理</button>{' '}
                                <button
                                  className={styles.tableAction}
                                  onClick={() =>
                                    act('report', r.id, 'rejected', '不成立')
                                  }
                                >
                                  驳回
                                </button>
                              </>
                            ) : (
                              '已审核'
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
export const getServerSideProps: GetServerSideProps<Props> = async ({
  req,
}) => ({
  props: {
    authenticated:
      Boolean(adminSessionToken()) &&
      req.cookies['cgp-admin-session'] === adminSessionToken(),
  },
});
