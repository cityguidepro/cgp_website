import Head from 'next/head';
import { useTranslation } from 'next-i18next';
import PalPage from '@/components/PalPage';

export { getServerSideProps } from '../pal';

export default function Demands() {
  const { t } = useTranslation('common');
  return <>
    <Head><title>{`${t('发需求')} | CityGuidePro`}</title></Head>
    <PalPage channel="demand" />
  </>;
}
