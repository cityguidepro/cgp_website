import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import SecondaryNav from '@/components/SecondaryNav';
const items = [
  ['/local-service', '本地服务'],
  ['/local-service/contractors', '本地承包商'],
  ['/local-service/community', '装修帖子'],
] as const;
export default function LocalServiceNav() {
  const router = useRouter();
  const { t } = useTranslation('common');
  const path = router.asPath.split('?')[0].replace(/\/$/, '');
  return (
    <SecondaryNav
      items={items.map(([href, label]) => [href, t(label)] as const)}
      activePath={path}
      ariaLabel={t('本地服务导航')}
    />
  );
}
