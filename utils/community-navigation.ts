import {
  Globe,
  AddressBook,
  Article,
  BookOpen,
  Books,
  Buildings,
  Mountains,
  Tent,
  GameController,
  GraduationCap,
  HouseLine,
  ShoppingBag,
  Wrench,
  ChatCircle,
} from '@/components/icons';

export const communityModules = {
  local: {
    label: '本地生活',
    entries: [
      ['/explore', '首页', HouseLine],
      ['/news', '新闻', Article],
      ['/pal', '找搭子', GameController],
      ['/market', '二手好物', ShoppingBag],
      ['/real-estate', '地产', Buildings],
      ['/ski-guide', '滑雪指南', Mountains],
      ['/camping-guide', '露营指南', Tent],
      ['/local-service', '本地服务', Wrench],
      ['/sites', '网址导航', Globe],
      ['/docs', '文档', BookOpen],
      ['/learning', '学习资料', GraduationCap],
    ],
  },
  commerce: {
    label: 'Global Trade',
    entries: [
      ['/commerce-news', '资讯', Article],
      ['/directory', '服务商目录', AddressBook],
      ['/knowledge', '知识中心', Books],
      ['/tools', '实用工具', Wrench],
      ['/demands', '发需求', ChatCircle],
    ],
  },
} as const;

export function isCommunityEntryActive(pathname: string, href: string) {
  return (
    pathname === href ||
    pathname.startsWith(href + '/') ||
    (href === '/explore' && pathname.startsWith('/post/'))
  );
}

export function communityModuleFor(pathname: string) {
  return communityModules.commerce.entries.some(([href]) =>
    isCommunityEntryActive(pathname, href),
  )
    ? 'commerce'
    : 'local';
}
