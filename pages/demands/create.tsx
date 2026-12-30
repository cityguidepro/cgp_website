import Head from 'next/head';
import { useTranslation } from 'next-i18next';
import CreatePost from '../dock/publications/edit';

export { getServerSideProps } from '../dock/publications/edit';

export default function CreateDemand() {
  const { t } = useTranslation('common');
  return <>
    <Head><title>{`${t('发布需求')} | CityGuidePro`}</title></Head>
    <CreatePost demand />
  </>;
}
