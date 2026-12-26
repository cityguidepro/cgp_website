import { CgpInput } from '@/shared/cgp/controls';
import Dialog from '@/components/Dialog';
import PageNavigation from '@/components/PageNavigation';
import type { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import TopbarSurface from '@/components/TopbarActions/TopbarSurface';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import CardExamples from '@/components/Card/Examples';
import ReaderTopbar from '@/components/Reader/ReaderTopbar';
import { useEffect, useMemo, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import {
  Buildings,
  CaretDown,
  Check,
  HouseLine,
  List,
  MagnifyingGlass,
  Palette,
  Plus,
  Trash,
  Wrench,
  X,
} from '@/components/icons';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import Button from '@/components/Button';
import { PillTab, PillTabs } from '@/components/PillTabs';
import ContentTag from '@/components/ContentTag';
import Avatar from '@/components/Avatar';
import StatusBadge from '@/components/StatusBadge';
import EmptyState from '@/components/EmptyState';
import Skeleton from '@/components/Skeleton';
import Callout from '@/components/Callout';
import Toast from '@/components/Toast';
import TextInput from '@/components/TextInput';
import TextArea from '@/components/TextArea';
import Select from '@/components/Select';
import SearchInput from '@/components/SearchInput';
import SecondaryNav from '@/components/SecondaryNav';
import ui from '@/shared/cgp/manifest.json';
import styles from '@/styles/design-system.module.scss';

function TokenValue({ token }: { token: string }) {
  const [value, setValue] = useState('');
  useEffect(() => {
    const read = () => setValue(getComputedStyle(document.documentElement).getPropertyValue(token).trim());
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, [token]);
  return <code>{token} · {value}</code>;
}

export default function DesignSystem() {
  const demoDialog = useRef<HTMLDialogElement>(null);
  const [topic, setTopic] = useState('全部');
  const [tab, setTab] = useState('all');
  const [showToast, setShowToast] = useState(true);
  const [title, setTitle] = useState('');
  const [region, setRegion] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [search, setSearch] = useState('');
  const [docSearch, setDocSearch] = useState('');
  const [topbarSearch, setTopbarSearch] = useState('');
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const navigation = useMemo(
    () => [
      { group: '开始使用', items: [{ id: 'overview', label: '概览' }] },
      { group: 'Foundations', items: [
        { id: 'foundations', label: '基础规范' },
        { id: 'colors', label: '颜色 Colors' },
        { id: 'spacing', label: '间距 Spacing' },
        { id: 'typography', label: '字体 Typography' },
      ] },
      { group: 'Components', items: [
        { id: 'components', label: '组件总览' },
        { id: 'cards', label: '卡片 Cards' },
        { id: 'buttons', label: '按钮 Buttons' },
        { id: 'tags', label: '标签与状态' },
        { id: 'navigation', label: '导航与 Tabs' },
        { id: 'reader-topbar', label: '知识中心顶栏' },
        { id: 'forms', label: '表单与菜单' },
        { id: 'select', label: 'Select 下拉选择' },
        { id: 'feedback', label: '反馈与加载' },
      ] },
      { group: 'Patterns', items: [
        { id: 'patterns', label: '组合模式' },
        { id: 'callouts', label: '信息提示 Callouts' },
        { id: 'empty-states', label: '空状态 Empty states' },
      ] },
    ],
    [],
  );
  const filteredNavigation = useMemo(() => {
    const keyword = docSearch.trim().toLowerCase();
    if (!keyword) return navigation;
    return navigation
      .map((group) => ({ ...group, items: group.items.filter((item) => `${group.group} ${item.label}`.toLowerCase().includes(keyword)) }))
      .filter((group) => group.items.length);
  }, [docSearch, navigation]);
  useEffect(() => {
    const ids = navigation.flatMap((group) => group.items.map((item) => item.id));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: '-96px 0px -70% 0px' },
    );
    ids.forEach((id) => { const element = document.getElementById(id); if (element) observer.observe(element); });
    return () => observer.disconnect();
  }, [navigation]);
  const goToSection = (id: string) => {
    setActiveSection(id);
    setSidebarOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <div className={styles.page}>
      <Head>
        <title>CGP Design System</title>
        <meta name="description" content="CityGuidePro UI Kit 与设计规范" />
      </Head>
      <TopbarSurface className={styles.topbar}>
        <div className={styles.brandArea}>
          <button type="button" className={styles.mobileMenu} onClick={() => setSidebarOpen(true)} aria-label="打开文档目录" aria-expanded={sidebarOpen}><List /></button>
          <Link href="/explore"><Logo size={30} withTitle color="var(--color-logo-text)" /></Link>
          <span className={styles.divider} />
          <div><strong>Design System</strong><small>v1.1</small></div>
        </div>
        <label className={styles.docSearch}>
          <MagnifyingGlass />
          <CgpInput value={docSearch} onChange={(event) => setDocSearch(event.target.value)} placeholder="搜索文档" aria-label="搜索文档" />
          {docSearch && <button type="button" onClick={() => setDocSearch('')} aria-label="清除搜索"><X /></button>}
        </label>
        <div className={styles.topActions}><Link href="/explore">返回网站</Link><ThemeToggle /></div>
      </TopbarSurface>
      <div className={styles.docsShell}>
        {sidebarOpen && <button type="button" className={styles.scrim} aria-label="关闭文档目录" onClick={() => setSidebarOpen(false)} />}
        <aside className={`${styles.docsSidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
          <header><strong>CGP Design System</strong><button type="button" onClick={() => setSidebarOpen(false)} aria-label="关闭文档目录"><X /></button></header>
          <nav aria-label="设计系统文档目录">
            {filteredNavigation.map((group) => {
              const collapsed = !docSearch && collapsedGroups[group.group];
              return <section key={group.group}>
                <button
                  type="button"
                  className={styles.groupToggle}
                  aria-expanded={!collapsed}
                  onClick={() => setCollapsedGroups((value) => ({ ...value, [group.group]: !value[group.group] }))}
                >
                  <span>{group.group}</span><CaretDown size={14} />
                </button>
                {!collapsed && group.items.map((item) => <button type="button" key={item.id} className={activeSection === item.id ? styles.activeDocLink : ''} aria-current={activeSection === item.id ? 'page' : undefined} onClick={() => goToSection(item.id)}>{item.label}</button>)}
              </section>;
            })}
            {!filteredNavigation.length && <p className={styles.noResults}>没有匹配的文档</p>}
          </nav>
          <footer><span>最后更新</span><strong>2026-10-22</strong></footer>
        </aside>
      <main className={styles.content}>
        <section id="overview" className={styles.hero}>
          <span>
            <Palette />
            设计系统
          </span>
          <h1>CGP Design System</h1>
          <small>UI {ui.version} · {ui.revision.slice(0, 12)}</small>
          <p>CityGuidePro 的视觉语言、UI Kit、交互状态与可访问性规范。</p>
          <small>Version 1.1 · 2026 · 约 8 分钟阅读</small>
        </section>
        <section id="foundations" className={styles.section}>
          <header>
            <span>01</span>
            <div>
              <h2>Foundations</h2>
              <p>颜色、字号、间距、圆角和阴影的全站基础。</p>
            </div>
          </header>
          <span id="colors" className={styles.docAnchor} />
          <div className={styles.colorGrid}>
            {[
              ['Primary', '--color-blue600'],
              ['Primary soft', '--color-blue100'],
              ['Text', '--color-gray800'],
              ['Secondary text', '--color-gray600'],
              ['Border', '--color-gray300'],
              ['Surface', '--color-main-content-bg'],
            ].map(([name, token]) => (
              <article key={token}>
                <i style={{ background: `var(${token})` }} />
                <strong>{name}</strong>
                <code>{token}</code>
              </article>
            ))}
          </div>
          <span id="spacing" className={styles.docAnchor} />
          <div className={styles.spacingScale} aria-label="间距标尺">
            {[
              ['Space 1', '--space-1'],
              ['Space 2', '--space-2'],
              ['Space 3', '--space-3'],
              ['Space 4', '--space-4'],
            ].map(([name, token]) => (
              <article key={token}>
                <i style={{ width: `var(${token})` }} />
                <strong>{name}</strong>
                <TokenValue token={token} />
              </article>
            ))}
          </div>
          <Demo title="页面与控件尺寸" description="当前视口下的主站样式变量">
            {['--max-page-width', '--home-max-width', '--page-gutter', '--sidebar-expanded',
              '--sidebar-folded', '--control-height-sm', '--control-height-md',
              '--control-height-lg', '--control-radius', '--tab-height'].map((token) => (
              <p key={token}><TokenValue token={token} /></p>
            ))}
          </Demo>
          <span id="typography" className={styles.docAnchor} />
          <div className={styles.typeScale}>
            <p className={styles.display}>Display 社区与生活</p>
            <h1>Heading 1 页面标题</h1>
            <h2>Heading 2 模块标题</h2>
            <p>Body 正文用于内容、说明和操作提示。</p>
            <small>Caption 辅助信息与时间</small>
          </div>
        </section>
        <section id="components" className={styles.section}>
          <header>
            <span>02</span>
            <div>
              <h2>Components</h2>
              <p>可在业务页面重复使用的基础组件。</p>
            </div>
          </header>
          <div className={styles.componentGrid}>
            <span id="cards" className={styles.docAnchor} />
            <Demo title="卡片 Cards" description="基础卡片和各频道使用的实际卡片。">
              {DEMO_CONTENT_ENABLED && <CardExamples />}
            </Demo>
            <span id="buttons" className={styles.docAnchor} />
            <Demo
              title="Buttons"
              description="默认、主要、危险、加载与尺寸状态"
            >
              <div className={styles.row}>
                <Button>默认按钮</Button>
                <Button filled>
                  <Plus />
                  创建帖子
                </Button>
                <Button light>轻量按钮</Button>
                <Button danger>
                  <Trash />
                  删除
                </Button>
                <Button loading>保存中</Button>
                <Button disabled>已禁用</Button>
              </div>
            </Demo>
            <span id="tags" className={styles.docAnchor} />
            <Demo
              title="Tags & Status"
              description="内容分类与系统状态需使用不同语义"
            >
              <div className={styles.row}>
                <ContentTag>温哥华生活</ContentTag>
                <StatusBadge dot>草稿</StatusBadge>
                <StatusBadge tone="info" dot>
                  审核中
                </StatusBadge>
                <StatusBadge tone="success" dot>
                  已发布
                </StatusBadge>
                <StatusBadge tone="warning">需要处理</StatusBadge>
                <StatusBadge tone="danger">已下架</StatusBadge>
              </div>
            </Demo>
            <span id="navigation" className={styles.docAnchor} />
            <Demo title="Tabs" description="一级与二级内容切换">
              <PillTabs label="内容分类">
                {[
                  ['all', '全部'],
                  ['follow', '关注'],
                  ['local', '本地'],
                ].map(([id, label]) => (
                  <PillTab
                    key={id}
                    active={tab === id}
                    onClick={() => setTab(id)}
                  >
                    {label}
                  </PillTab>
                ))}
              </PillTabs>
            </Demo>
            <Demo title="新闻主题" description="16px 文字，选中项显示底线，窄屏横向滚动">
              <PillTabs variant="underline" label="新闻主题">
                {['全部', '本地资讯', '生活指南'].map((name) => (
                  <PillTab key={name} active={topic === name} onClick={() => setTopic(name)}>
                    {name}
                  </PillTab>
                ))}
              </PillTabs>
            </Demo>
            <Demo
              title="Secondary navigation"
              description="频道内所有二级页面统一使用透明背景、蓝色选中线与 48px 高度"
            >
              <SecondaryNav
                items={
                  [
                    ['#overview', '地产首页'],
                    ['#listings', 'MLS房源'],
                    ['#agents', '地产经纪'],
                  ] as const
                }
                activePath="#overview"
                ariaLabel="二级导航示例"
              />
            </Demo>
            <Demo
              title="Application sidebar"
              description="业务模块统一使用 264px 展开宽度、72px 折叠宽度、22px 图标与相同选中状态"
            >
              <aside className={styles.sidebarExample}>
                <a href="#overview">
                  <HouseLine size={22} />
                  首页
                </a>
                <a href="#listings" className={styles.sidebarActive}>
                  <Buildings size={22} />
                  地产
                </a>
                <a href="#services">
                  <Wrench size={22} />
                  本地服务
                </a>
              </aside>
            </Demo>
            <Demo title="Avatars" description="图片头像、姓名占位与在线状态">
              <div className={styles.row}>
                <Avatar name="CG" size="small" />
                <Avatar name="Vincent" status="online" />
                <Avatar name="Kathleen" size="large" status="offline" />
              </div>
            </Demo>
            <span id="reader-topbar" className={styles.docAnchor} />
            <Demo
              title="知识中心顶栏"
              description="品牌入口、模块导航、知识搜索、管理后台、主题与语言切换。"
              className={styles.topbarDemo}
            >
              <ReaderTopbar
                knowledge
                embedded
                noun="知识"
                query={topbarSearch}
                onQueryChange={setTopbarSearch}
              />
            </Demo>
            <span id="forms" className={styles.docAnchor} />
            <Demo
              title="Form controls"
              description="输入、搜索、下拉菜单和多行文本使用统一高度、圆角与焦点状态"
            >
              <div className={styles.formDemo}>
                <div className={styles.formField}>
                  <label htmlFor="design-system-form-search">搜索</label>
                  <SearchInput
                    id="design-system-form-search"
                    value={search}
                    onChange={setSearch}
                    placeholder="搜索内容"
                  />
                </div>
                <label>
                  标题
                  <TextInput
                    value={title}
                    onUpdate={setTitle}
                    placeholder="请输入帖子标题"
                  />
                </label>
                <label>
                  分类
                  <Select
                    fullWidth
                    value={category}
                    onChange={setCategory}
                    options={[
                      { value: 'life', text: '生活' },
                      { value: 'pal', text: '找搭子' },
                      { value: 'market', text: '二手好物' },
                    ]}
                  />
                </label>
                <label>
                  描述
                  <TextArea
                    value={description}
                    onUpdate={setDescription}
                    placeholder="请输入内容"
                  />
                </label>
              </div>
            </Demo>
            <span id="select" className={styles.docAnchor} />
            <Demo
              title="Select 下拉选择"
              description="默认高度与中号按钮和搜索框一致。选择作业地后可重置，右侧展示禁用状态。"
            >
              <div className={styles.row}>
                <Select
                  aria-label="作业地"
                  value={region}
                  onChange={setRegion}
                  options={[
                    { value: '', text: '全部作业地' },
                    { value: 'richmond', text: '列治文 Richmond, BC' },
                    { value: 'toronto', text: '多伦多 Toronto, ON' },
                  ]}
                />
                <Button light onClick={() => setRegion('')}>
                  重置
                </Button>
                <Select
                  disabled
                  aria-label="语言（禁用）"
                  value=""
                  onChange={() => {}}
                  options={[{ value: '', text: '全部语言' }]}
                />
              </div>
            </Demo>
            <Demo
              title="Dropdown menu"
              description="筛选菜单、语言菜单与头像菜单统一使用相同圆角、阴影、内边距和蓝色状态"
            >
              <div className={styles.menuExample}>
                <button type="button">
                  选择地区 <CaretDown size={15} />
                </button>
                <div className={styles.menuSurface}>
                  <button type="button" className={styles.menuSelected}>
                    大温地区 <Check size={15} />
                  </button>
                  <button type="button">大多地区</button>
                  <button type="button">加拿大其他地区</button>
                </div>
              </div>
            </Demo>
            <span id="feedback" className={styles.docAnchor} />
            <Demo title="Skeleton" description="数据读取时保持页面结构稳定">
              <div className={styles.skeletonDemo}>
                <Skeleton width={46} height={46} radius={23} />
                <div>
                  <Skeleton width="42%" />
                  <Skeleton width="90%" />
                  <Skeleton width="68%" />
                </div>
              </div>
            </Demo>
          </div>
        </section>
        <section id="patterns" className={styles.section}>
          <header>
            <span>03</span>
            <div>
              <h2>Patterns</h2>
              <p>页面级反馈和组合模式。</p>
            </div>
          </header>
          <div className={styles.stack}>
            <span id="callouts" className={styles.docAnchor} />
            <Callout title="信息提示">说明不会阻塞用户的上下文信息。</Callout>
            <Callout tone="success" title="发布成功">
              内容已经保存到个人主页。
            </Callout>
            <Callout tone="warning" title="请检查信息">
              房源地址尚未填写完整。
            </Callout>
            <Callout tone="danger" title="上传失败">
              请检查文件大小和格式。
            </Callout>
            <Demo title="弹窗" description="使用与访客操作相同的原生弹窗">
              <Button type="button" onClick={() => demoDialog.current?.showModal()}>
                打开弹窗
              </Button>
              <Dialog ref={demoDialog} aria-label="弹窗示例">
                <p>按 Esc 或点击关闭返回。</p>
                <Button type="button" onClick={() => demoDialog.current?.close()}>关闭</Button>
              </Dialog>
            </Demo>
            <Demo title="文档翻页" description="文档和知识中心共用的前后篇导航">
              <PageNavigation
                label="翻页示例"
                previous={{ title: '文档中心', href: '/docs/' }}
                next={{ title: '知识中心', href: '/knowledge/' }}
              />
            </Demo>
            <span id="empty-states" className={styles.docAnchor} />
            <EmptyState
              compact
              title="暂时没有内容"
              description="发布第一条内容，开始和社区成员交流。"
              actionLabel="创建帖子"
              actionHref="/dock/publications/edit"
            />
          </div>
        </section>
      </main>
      </div>
      <footer className={styles.footer}>
        <span>© 2026 CityGuidePro</span>
        <Link href="/explore">返回网站</Link>
      </footer>
      {showToast && (
        <div className={styles.toastDemo}>
          <Toast
            tone="success"
            title="UI Kit 已加载"
            message="这是 Toast 成功反馈样式。"
            onClose={() => setShowToast(false)}
          />
        </div>
      )}
    </div>
  );
}
function Demo({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article className={className ? `${styles.demo} ${className}` : styles.demo}>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className={styles.canvas}>{children}</div>
    </article>
  );
}

export const getStaticProps: GetStaticProps = async ({ locale }) => ({
  props: await serverSideTranslations(locale ?? 'cn', ['common']),
});
