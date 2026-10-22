import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import {
  Buildings,
  CaretDown,
  Check,
  HouseLine,
  Palette,
  Plus,
  Trash,
  Wrench,
} from '@phosphor-icons/react';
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
import styles from '@/styles/design-system.module.scss';

export default function DesignSystem() {
  const [tab, setTab] = useState('all');
  const [showToast, setShowToast] = useState(true);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [search, setSearch] = useState('');
  return (
    <div className={styles.page}>
      <Head>
        <title>CGP Design System</title>
        <meta name="description" content="CityGuidePro UI Kit 与设计规范" />
      </Head>
      <header className={styles.topbar}>
        <Link href="/explore">
          <Logo size={30} withTitle color="var(--color-logo-text)" />
        </Link>
        <nav>
          <a href="#foundations">Foundations</a>
          <a href="#components">Components</a>
          <a href="#patterns">Patterns</a>
        </nav>
        <ThemeToggle />
      </header>
      <main>
        <section className={styles.hero}>
          <span>
            <Palette />
            设计系统
          </span>
          <h1>CGP Design System</h1>
          <p>CityGuidePro 的视觉语言、UI Kit、交互状态与可访问性规范。</p>
          <small>Version 1.0 · 2026</small>
        </section>
        <section id="foundations" className={styles.section}>
          <header>
            <span>01</span>
            <div>
              <h2>Foundations</h2>
              <p>颜色、字号、间距、圆角和阴影的全站基础。</p>
            </div>
          </header>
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
          <div className={styles.spacingScale} aria-label="间距标尺">
            {[
              ['Space 1', '--space-1', '8px'],
              ['Space 2', '--space-2', '16px'],
              ['Space 3', '--space-3', '24px'],
              ['Space 4', '--space-4', '32px'],
            ].map(([name, token, value]) => (
              <article key={token}>
                <i style={{ width: `var(${token})` }} />
                <strong>{name}</strong>
                <code>
                  {token} · {value}
                </code>
              </article>
            ))}
          </div>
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
            <Demo
              title="Form controls"
              description="输入、搜索、下拉菜单和多行文本使用统一高度、圆角与焦点状态"
            >
              <div className={styles.formDemo}>
                <label>
                  搜索
                  <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="搜索内容"
                  />
                </label>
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
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <article className={styles.demo}>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className={styles.canvas}>{children}</div>
    </article>
  );
}
