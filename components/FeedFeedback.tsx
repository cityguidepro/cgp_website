import { useTranslation } from 'next-i18next';
import Button from '@/components/Button';
import Skeleton, { SlowLoad } from '@/components/Skeleton';

export function FeedLoading() {
  const { t } = useTranslation('common');
  return (
    <SlowLoad>
      <div role="status" aria-label={t('正在加载帖子')}>
        <Skeleton height={120} />
      </div>
    </SlowLoad>
  );
}

type ErrorProps = {
  retry: () => void;
  message?: string;
  className?: string;
};

export function FeedError({ retry, message, className }: ErrorProps) {
  const { t } = useTranslation('common');
  return (
    <div role="alert">
      {message ?? t('加载失败')}{' '}
      <Button type="button" inlineAction className={className} onClick={retry}>
        {t('重试')}
      </Button>
    </div>
  );
}
