import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import SecondaryNav from '@/components/SecondaryNav';

const items = [
  ['/ski-guide', '滑雪指南'],
  ['/ski-guide/resorts', '雪场'],
  ['/ski-guide/learn', '滑雪知识'],
  ['/ski-guide/courses', '课程'],
  ['/ski-guide/rentals', '装备租赁'],
  ['/ski-guide/coaches', '滑雪教练'],
  ['/ski-guide/industry', '滑雪行业'],
  ['/ski-guide/schools', '滑雪学校'],
] as const;

export default function SkiGuideNav() {
  const router = useRouter();
  const { t } = useTranslation('common');
  const path = router.asPath.split('?')[0].replace(/\/$/, '') || '/';
  return (
    <SecondaryNav
      items={items.map(([href, label]) => [href, t(label)] as const)}
      activePath={path}
      ariaLabel={t('滑雪指南导航')}
      isActive={(href, currentPath) =>
        currentPath === href ||
        (href !== '/ski-guide' && currentPath.startsWith(href + '/'))
      }
    />
  );
}
