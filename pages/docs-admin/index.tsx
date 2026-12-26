import { CgpChoiceInput, CgpInput, CgpNativeSelect, CgpTextarea } from '@/shared/cgp/controls';
import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  FloppyDisk,
  Gear,
  MagnifyingGlass,
  Plus,
  SlidersHorizontal,
  Trash,
  UserCircle,
  X,
} from '@/components/icons';
import ThemeToggle from '@/components/ThemeToggle';
import TiptapEditor from '@/components/docs/TiptapEditor';
import styles from '@/styles/docs-admin.module.scss';
import { adminSessionToken } from '@/utils/admin-auth';

type Props = { authenticated: boolean };
type Section = {
  id: number;
  parent_id: number;
  title: string;
  slug: string;
  sort_order: number;
  status: number;
};
type Doc = {
  id: number;
  section_id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  language: string;
  icon: string;
  status: 'draft' | 'published';
  sort_order: number;
  update_time: number;
};
type Settings = {
  site_title: string;
  site_description: string;
  default_language: string;
  admin_name: string;
  admin_email: string;
  admin_bio: string;
  timezone: string;
  compact_mode: string;
  auto_save: string;
  show_line_numbers: string;
  word_wrap: string;
  default_editor_mode: string;
};
const emptyDoc = (section = 0): Partial<Doc> => ({
  section_id: section,
  title: '',
  slug: '',
  summary: '',
  content: '<h1>文档标题</h1><p>开始编写文档内容…</p>',
  language: 'zh-CN',
  icon: '',
  status: 'draft',
  sort_order: 0,
});

export default function DocsAdmin({ authenticated }: Props) {
  const [auth, setAuth] = useState(authenticated);
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
  });
  const [sections, setSections] = useState<Section[]>([]);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [settings, setSettings] = useState<Settings>({
    site_title: 'CGP 文档中心',
    site_description: 'CityGuidePro 产品说明、使用指南与帮助文档',
    default_language: 'zh-CN',
    admin_name: 'CGP Administrator',
    admin_email: '',
    admin_bio: '负责维护 CityGuidePro 文档内容与导航。',
    timezone: 'America/Vancouver',
    compact_mode: '0',
    auto_save: '1',
    show_line_numbers: '1',
    word_wrap: '1',
    default_editor_mode: 'visual',
  });
  const [editing, setEditing] = useState<Partial<Doc> | null>(null);
  const [editingSection, setEditingSection] = useState<Partial<Section> | null>(
    null,
  );
  const [query, setQuery] = useState('');
  const [state, setState] = useState('');
  const [sectionTitle, setSectionTitle] = useState('');
  const [editorMode, setEditorMode] = useState<'visual' | 'html' | 'preview'>(
    'visual',
  );
  const [view, setView] = useState<
    'documents' | 'navigation' | 'settings' | 'profile' | 'preferences'
  >('documents');
  const load = async () => {
    const r = await fetch('/api/admin/documents');
    if (r.ok) {
      const j = await r.json();
      setSections(j.data.sections);
      setDocs(j.data.documents);
      setSettings({ ...settings, ...j.data.settings });
    }
  };
  useEffect(() => {
    if (auth) load();
  }, [auth]);
  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    if (r.ok) setAuth(true);
    else setState('管理员账号或密码不正确');
  };
  const action = async (payload: any) => {
    setState('正在保存…');
    const r = await fetch('/api/admin/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || j?.code !== 0) {
      setState(j?.msg || '操作失败');
      return false;
    }
    setState('保存成功');
    await load();
    return true;
  };
  const saveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await action({ type: 'document_save', ...editing })) setEditing(null);
  };
  const filtered = useMemo(
    () =>
      docs.filter((d) =>
        `${d.title} ${d.slug} ${d.language}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [docs, query],
  );
  if (!auth)
    return (
      <main className={styles.login}>
        <ThemeToggle />
        <form onSubmit={login}>
          <BookOpen size={34} />
          <h1>文档管理后台</h1>
          <a href="https://admin.cityguidepro.ca/admin/collections/cgp-documents" style={{textDecoration: "underline"}}>在社区后台编辑和发布线上文档 ↗</a>
          <p>原文档后台使用 CGP 管理员账号登录</p>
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
          {state && <span>{state}</span>}
          <button>登录</button>
          <Link href="/docs">返回文档中心</Link>
        </form>
      </main>
    );
  return (
    <div className={styles.page}>
      <Head>
        <title>文档管理后台 · CGP</title>
      </Head>
      <aside>
        <Link href="/docs" className={styles.brand}>
          <BookOpen />
          <strong>文档管理</strong>
        </Link>
        <nav>
          <button
            className={view === 'documents' ? styles.active : ''}
            onClick={() => {
              setView('documents');
              setEditing(null);
            }}
          >
            文档
          </button>
          <button
            className={view === 'navigation' ? styles.active : ''}
            onClick={() => {
              setView('navigation');
              setEditing(null);
            }}
          >
            导航管理
          </button>
          <button
            className={view === 'settings' ? styles.active : ''}
            onClick={() => {
              setView('settings');
              setEditing(null);
            }}
          >
            <Gear />
            站点设置
          </button>
          <button
            className={view === 'profile' ? styles.active : ''}
            onClick={() => {
              setView('profile');
              setEditing(null);
            }}
          >
            <UserCircle />
            个人资料
          </button>
          <button
            className={view === 'preferences' ? styles.active : ''}
            onClick={() => {
              setView('preferences');
              setEditing(null);
            }}
          >
            <SlidersHorizontal />
            用户设置
          </button>
        </nav>
        <div>
          <Link href="/admin">综合管理后台</Link>
          <Link href="/docs">查看文档网站</Link>
        </div>
      </aside>
      <main>
        <header>
          <div>
            <a href="https://admin.cityguidepro.ca/admin/collections/cgp-documents" style={{textDecoration: "underline"}}>在社区后台编辑和发布线上文档 ↗</a>
            <h1>
              {view === 'documents'
                ? '文档'
                : view === 'navigation'
                ? '导航管理'
                : view === 'settings'
                ? '站点设置'
                : view === 'profile'
                ? '个人资料'
                : '用户设置'}
            </h1>
          </div>
          <ThemeToggle />
        </header>
        <section className={styles.content}>
          {view === 'settings' ? (
            <form
              className={styles.settingsPanel}
              onSubmit={async (e) => {
                e.preventDefault();
                await action({ type: 'settings_save', settings });
              }}
            >
              <header>
                <h2>站点设置</h2>
                <p>管理前台显示的站点名称、说明和默认语言。</p>
              </header>
              <label>
                站点名称
                <CgpInput
                  value={settings.site_title}
                  onChange={(e) =>
                    setSettings({ ...settings, site_title: e.target.value })
                  }
                />
              </label>
              <label>
                站点说明
                <CgpTextarea
                  rows={3}
                  value={settings.site_description}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      site_description: e.target.value,
                    })
                  }
                />
              </label>
              <label>
                默认语言
                <CgpNativeSelect
                  value={settings.default_language}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      default_language: e.target.value,
                    })
                  }
                >
                  <option value="zh-CN">简体中文</option>
                  <option value="zh-TW">繁體中文</option>
                  <option value="en">English</option>
                  <option value="ja">日本語</option>
                  <option value="ko">한국어</option>
                </CgpNativeSelect>
              </label>
              <footer>
                <span>{state}</span>
                <button>
                  <FloppyDisk />
                  保存设置
                </button>
              </footer>
            </form>
          ) : view === 'profile' ? (
            <form
              className={styles.profilePanel}
              onSubmit={async (e) => {
                e.preventDefault();
                await action({ type: 'settings_save', settings });
              }}
            >
              <header>
                <div className={styles.profileAvatar}>
                  <UserCircle size={42} />
                </div>
                <div>
                  <h2>个人资料</h2>
                  <p>管理文档后台中显示的管理员信息。</p>
                </div>
              </header>
              <div className={styles.profileGrid}>
                <label>
                  显示名称
                  <CgpInput
                    value={settings.admin_name}
                    onChange={(e) =>
                      setSettings({ ...settings, admin_name: e.target.value })
                    }
                  />
                </label>
                <label>
                  邮箱地址
                  <CgpInput
                    type="email"
                    value={settings.admin_email}
                    onChange={(e) =>
                      setSettings({ ...settings, admin_email: e.target.value })
                    }
                    placeholder="admin@example.com"
                  />
                </label>
                <label className={styles.wide}>
                  个人简介
                  <CgpTextarea
                    rows={4}
                    value={settings.admin_bio}
                    onChange={(e) =>
                      setSettings({ ...settings, admin_bio: e.target.value })
                    }
                  />
                </label>
              </div>
              <footer>
                <span>{state}</span>
                <button>
                  <FloppyDisk />
                  保存个人资料
                </button>
              </footer>
            </form>
          ) : view === 'preferences' ? (
            <form
              className={styles.preferencesPanel}
              onSubmit={async (e) => {
                e.preventDefault();
                await action({ type: 'settings_save', settings });
              }}
            >
              <header>
                <h2>用户设置</h2>
                <p>调整文档后台的语言、时区和编辑器偏好。</p>
              </header>
              <section>
                <h3>外观与区域</h3>
                <div className={styles.preferenceGrid}>
                  <label>
                    界面主题
                    <span>
                      <ThemeToggle />
                    </span>
                  </label>
                  <label>
                    语言
                    <CgpNativeSelect
                      value={settings.default_language}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          default_language: e.target.value,
                        })
                      }
                    >
                      <option value="zh-CN">简体中文</option>
                      <option value="zh-TW">繁體中文</option>
                      <option value="en">English</option>
                      <option value="ja">日本語</option>
                      <option value="ko">한국어</option>
                    </CgpNativeSelect>
                  </label>
                  <label>
                    时区
                    <CgpNativeSelect
                      value={settings.timezone}
                      onChange={(e) =>
                        setSettings({ ...settings, timezone: e.target.value })
                      }
                    >
                      <option value="America/Vancouver">
                        Vancouver (UTC−8/−7)
                      </option>
                      <option value="Asia/Shanghai">
                        China Standard Time (UTC+8)
                      </option>
                      <option value="America/New_York">Eastern Time</option>
                      <option value="Europe/London">London</option>
                      <option value="Asia/Tokyo">Tokyo</option>
                    </CgpNativeSelect>
                  </label>
                </div>
              </section>
              <section>
                <h3>编辑器</h3>
                <div className={styles.switchList}>
                  {[
                    ['auto_save', '自动保存', '编辑时自动保存草稿偏好'],
                    ['show_line_numbers', '显示行号', '在源码编辑模式显示行号'],
                    ['word_wrap', '自动换行', '长文本自动换行显示'],
                    ['compact_mode', '紧凑模式', '减少后台列表间距'],
                  ].map(([key, title, description]) => (
                    <label key={key}>
                      <span>
                        <strong>{title}</strong>
                        <small>{description}</small>
                      </span>
                      <CgpChoiceInput
                        type="checkbox"
                        checked={settings[key as keyof Settings] === '1'}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            [key]: e.target.checked ? '1' : '0',
                          })
                        }
                      />
                    </label>
                  ))}
                </div>
              </section>
              <footer>
                <span>{state}</span>
                <button>
                  <FloppyDisk />
                  保存用户设置
                </button>
              </footer>
            </form>
          ) : editing ? (
            <form className={styles.editor} onSubmit={saveDoc}>
              <header>
                <div className={styles.editorHeading}>
                  <span>
                    <BookOpen size={20} />
                  </span>
                  <div>
                    <h2>
                      {editing.id ? 'Edit Document' : 'Create New Document'}
                    </h2>
                    <p>
                      {editing.id
                        ? 'Update the document content and settings'
                        : 'Create a new documentation page'}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={() => setEditing(null)}>
                  <X />
                </button>
              </header>
              <div className={styles.fields}>
                <label>
                  Document Title
                  <CgpInput
                    required
                    value={editing.title || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                    placeholder="Enter document title..."
                  />
                </label>
                <label>
                  Icon (optional)
                  <CgpNativeSelect
                    value={editing.icon || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, icon: e.target.value })
                    }
                  >
                    <option value="">No Icon</option>
                    <option value="BookOpen">Book Open</option>
                    <option value="Layers">Layers</option>
                    <option value="Code">Code</option>
                    <option value="Map">Map</option>
                    <option value="FileText">File Text</option>
                    <option value="Settings">Settings</option>
                    <option value="Database">Database</option>
                    <option value="Globe">Globe</option>
                  </CgpNativeSelect>
                </label>
                <label>
                  Parent Section
                  <CgpNativeSelect
                    required
                    value={editing.section_id || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        section_id: Number(e.target.value),
                      })
                    }
                  >
                    <option value="">Select parent section</option>
                    {sections.map((s) => (
                      <option value={s.id} key={s.id}>
                        {s.parent_id ? '　' : ''}
                        {s.title}
                      </option>
                    ))}
                  </CgpNativeSelect>
                </label>
                <label>
                  Position
                  <CgpInput
                    type="number"
                    min="0"
                    value={editing.sort_order || 0}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        sort_order: Number(e.target.value),
                      })
                    }
                  />
                </label>
                <label>
                  URL Path
                  <CgpInput
                    value={editing.slug || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, slug: e.target.value })
                    }
                    placeholder="Generated from title when empty"
                  />
                </label>
                <label>
                  Publish Status
                  <CgpNativeSelect
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value as Doc['status'],
                      })
                    }
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </CgpNativeSelect>
                </label>
                <label>
                  Language
                  <CgpNativeSelect
                    value={editing.language || 'zh-CN'}
                    onChange={(e) =>
                      setEditing({ ...editing, language: e.target.value })
                    }
                  >
                    <option value="zh-CN">简体中文</option>
                    <option value="zh-TW">繁體中文</option>
                    <option value="en">English</option>
                    <option value="ja">日本語</option>
                    <option value="ko">한국어</option>
                  </CgpNativeSelect>
                </label>
                <label className={styles.wide}>
                  Summary
                  <CgpTextarea
                    rows={2}
                    value={editing.summary || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, summary: e.target.value })
                    }
                  />
                </label>
              </div>
              <div className={styles.contentLabel}>Document Content</div>
              <div className={styles.editorTabs}>
                <button
                  type="button"
                  className={editorMode === 'visual' ? styles.selectedTab : ''}
                  onClick={() => setEditorMode('visual')}
                >
                  Editor
                </button>
                <button
                  type="button"
                  className={editorMode === 'html' ? styles.selectedTab : ''}
                  onClick={() => setEditorMode('html')}
                >
                  Markdown / HTML
                </button>
                <button
                  type="button"
                  className={editorMode === 'preview' ? styles.selectedTab : ''}
                  onClick={() => setEditorMode('preview')}
                >
                  Preview
                </button>
              </div>
              <div className={styles.composer}>
                {editorMode === 'html' ? (
                  <label>
                    <CgpTextarea
                      required
                      value={editing.content || ''}
                      onChange={(e) =>
                        setEditing({ ...editing, content: e.target.value })
                      }
                    />
                  </label>
                ) : editorMode === 'preview' ? (
                  <div className={styles.previewPane}>
                    <article
                      dangerouslySetInnerHTML={{
                        __html: editing.content || '',
                      }}
                    />
                  </div>
                ) : (
                  <div className={styles.visualComposer}>
                    <TiptapEditor
                      content={editing.content || ''}
                      onChange={(content) =>
                        setEditing((current) => ({ ...current, content }))
                      }
                    />
                    <small>
                      支持快捷键、标题、列表、引用、代码块、链接、图片和表格。
                    </small>
                  </div>
                )}
              </div>
              <footer>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </button>
                <span>{state}</span>
                <button type="submit">
                  <FloppyDisk />
                  {editing.id ? 'Update' : 'Create'} Document
                </button>
              </footer>
            </form>
          ) : (
            <>
              <div
                className={`${styles.toolbar} ${
                  view !== 'documents' ? styles.hidden : ''
                }`}
              >
                <label>
                  <MagnifyingGlass />
                  <CgpInput
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="搜索文档"
                  />
                </label>
                <button
                  onClick={() => {
                    setEditorMode('visual');
                    setEditing(emptyDoc(sections[0]?.id));
                  }}
                >
                  <Plus />
                  新建文档
                </button>
              </div>
              <div
                className={`${styles.panel} ${
                  view !== 'documents' ? styles.hidden : ''
                }`}
              >
                <table>
                  <thead>
                    <tr>
                      <th>标题</th>
                      <th>分类</th>
                      <th>语言</th>
                      <th>状态</th>
                      <th>排序</th>
                      <th>更新时间</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((d) => (
                      <tr key={d.id}>
                        <td>
                          <strong>{d.title}</strong>
                          <small>/docs/{d.slug}</small>
                        </td>
                        <td>
                          {sections.find((s) => s.id === d.section_id)?.title}
                        </td>
                        <td>{d.language || 'zh-CN'}</td>
                        <td>
                          <span
                            className={
                              d.status === 'published'
                                ? styles.published
                                : styles.draft
                            }
                          >
                            {d.status === 'published' ? '已发布' : '草稿'}
                          </span>
                        </td>
                        <td>{d.sort_order}</td>
                        <td>
                          {new Date(d.update_time * 1000).toLocaleDateString(
                            'zh-CN',
                          )}
                        </td>
                        <td>
                          <button
                            onClick={() => {
                              setEditorMode('visual');
                              setEditing(d);
                            }}
                          >
                            编辑
                          </button>
                          <button
                            className={styles.delete}
                            onClick={async () => {
                              if (confirm('确定删除这篇文档吗？'))
                                await action({
                                  type: 'document_delete',
                                  id: d.id,
                                });
                            }}
                          >
                            <Trash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div
                className={`${styles.sections} ${
                  view !== 'navigation' ? styles.hidden : ''
                }`}
                id="sections"
              >
                <header>
                  <div>
                    <h2>导航结构</h2>
                    <p>管理一级分组、二级栏目、路径和显示顺序。</p>
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (
                        await action({
                          type: 'section_save',
                          title: sectionTitle,
                          sort_order: sections.length * 10 + 10,
                          status: 1,
                        })
                      )
                        setSectionTitle('');
                    }}
                  >
                    <CgpInput
                      required
                      value={sectionTitle}
                      onChange={(e) => setSectionTitle(e.target.value)}
                      placeholder="新建一级分组"
                    />
                    <button>
                      <Plus />
                      添加分组
                    </button>
                  </form>
                </header>
                <div>
                  {sections.map((s) => (
                    <article key={s.id}>
                      <span>
                        <strong>
                          {s.parent_id ? '└─ ' : ''}
                          {s.title}
                        </strong>
                        <small>
                          {s.parent_id ? '二级栏目' : '一级分组'} · /{s.slug} ·
                          排序 {s.sort_order}
                        </small>
                      </span>
                      <span className={styles.sectionActions}>
                        <button onClick={() => setEditingSection(s)}>
                          编辑
                        </button>
                        <button
                          onClick={async () => {
                            if (confirm('确定删除这个分类吗？'))
                              await action({
                                type: 'section_delete',
                                id: s.id,
                              });
                          }}
                        >
                          <Trash />
                        </button>
                      </span>
                    </article>
                  ))}
                </div>
                {editingSection && (
                  <form
                    className={styles.sectionEditor}
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (
                        await action({
                          type: 'section_save',
                          ...editingSection,
                        })
                      )
                        setEditingSection(null);
                    }}
                  >
                    <label>
                      分类名称
                      <CgpInput
                        value={editingSection.title || ''}
                        onChange={(e) =>
                          setEditingSection({
                            ...editingSection,
                            title: e.target.value,
                          })
                        }
                      />
                    </label>
                    <label>
                      路径
                      <CgpInput
                        value={editingSection.slug || ''}
                        onChange={(e) =>
                          setEditingSection({
                            ...editingSection,
                            slug: e.target.value,
                          })
                        }
                      />
                    </label>
                    <label>
                      父级分类
                      <CgpNativeSelect
                        value={editingSection.parent_id || 0}
                        onChange={(e) =>
                          setEditingSection({
                            ...editingSection,
                            parent_id: Number(e.target.value),
                          })
                        }
                      >
                        <option value={0}>顶级分类</option>
                        {sections
                          .filter(
                            (s) => s.id !== editingSection.id && !s.parent_id,
                          )
                          .map((s) => (
                            <option value={s.id} key={s.id}>
                              {s.title}
                            </option>
                          ))}
                      </CgpNativeSelect>
                    </label>
                    <label>
                      排序
                      <CgpInput
                        type="number"
                        value={editingSection.sort_order || 0}
                        onChange={(e) =>
                          setEditingSection({
                            ...editingSection,
                            sort_order: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                    <button>保存分类</button>
                    <button
                      type="button"
                      onClick={() => setEditingSection(null)}
                    >
                      取消
                    </button>
                  </form>
                )}
              </div>
            </>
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
