import Button from '@/components/Button';
import Callout from '@/components/Callout';
import Layout from '@/components/Dock/Settings';
import Loader from '@/components/Loader';
import styles from './index.module.scss';
import { useTranslation } from 'next-i18next';

type Props = { loading: boolean; error: string; retry: () => void };

export default function SettingsUserState({ loading, error, retry }: Props) {
  const { t } = useTranslation('common');
  return (
    <Layout>
      <div className={styles.state}>
        {loading ? (
          <>
            <Loader />
            <p>{t('正在加载用户资料…')}</p>
          </>
        ) : (
          <>
            <Callout tone="danger" title={t('无法加载设置')}>
              {t(error || '用户资料加载失败')}
            </Callout>
            <Button onClick={retry}>{t('重新加载')}</Button>
          </>
        )}
      </div>
    </Layout>
  );
}
