import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import SecondaryNav from '@/components/SecondaryNav';

const items = [
  ['/real-estate', '地产首页'],
  ['/real-estate/mls', 'MLS房源'],
  ['/real-estate/rent', '租房'],
  ['/real-estate/agents', '地产经纪'],
  ['/real-estate/industry', '地产行业'],
  ['/real-estate/schools', '学区'],
] as const;

export default function RealEstateNav() {
  const router = useRouter();
  const { t } = useTranslation('common');
  const path = router.asPath.split('?')[0].replace(/\/$/, '') || '/';
  return (
    <SecondaryNav
      items={items.map(([href, label]) => [href, t(label)] as const)}
      activePath={path}
      ariaLabel={t('地产频道导航')}
      isActive={(href, currentPath) =>
        currentPath === href ||
        (href !== '/real-estate' && currentPath.startsWith(href + '/')) ||
        (href === '/real-estate/mls' && /^\/real-estate\/\d+/.test(currentPath))
      }
    />
  );
}
