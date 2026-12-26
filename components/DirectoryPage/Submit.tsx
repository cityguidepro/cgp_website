import { CgpInput } from '@/shared/cgp/controls';
import { useTranslation } from 'next-i18next';
import { useState } from 'react';
import Button from '@/components/Button';
import Card from '@/components/Card';
import styles from './index.module.scss';

export default function Submit({ onSaved }: { onSaved: () => Promise<void> }) {
  const { t } = useTranslation('common');

  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{
    domain: string;
    published: boolean;
  }>();
  return (
    <div className={styles.submit}>
      <Card className={styles.application}>
        <strong>{t('申请收录')}</strong>
        <p>{t('输入企业官网，系统将自动整理服务信息，审核通过后公开展示。')}</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy || !url.trim()) return;
            setBusy(true);
            setError('');
            setReceipt(undefined);
            try {
              const response = await fetch('/api/directory-submit/', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'x-provider-submission': '1',
                },
                body: JSON.stringify({ url: url.trim() }),
              });
              if (!response.ok) {
                setError(
                  response.status === 400
                    ? '请填写有效的企业官网域名'
                    : response.status === 422
                      ? '无法读取官网，请检查网址后重试'
                      : response.status === 429
                        ? '提交频繁，请稍后再试'
                        : '暂时无法提交，请稍后重试',
                );
                return;
              }
              const result = await response.json();
              if (!result.created) setReceipt(result);
              await onSaved();
              setUrl('');
            } catch {
              setError('暂时无法提交，请稍后重试');
            } finally {
              setBusy(false);
            }
          }}
        >
          <CgpInput
            type="text"
            inputMode="url"
            autoComplete="url"
            required
            maxLength={1024}
            disabled={busy}
            aria-label={t('企业官网')}
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setReceipt(undefined);
              setError('');
            }}
            placeholder="https://example.ca"
          />
          <Button type="submit" filled disabled={!url.trim()} loading={busy}>
            {t(busy ? '正在读取官网' : '提交申请')}
          </Button>
        </form>
        {error && <p role="alert">{t(error)}</p>}
      </Card>
      {receipt && (
        <Card className={styles.application}>
          <strong>{receipt.domain}</strong>
          <p role="status">
            {t(
              receipt.published
                ? '该官网已收录，无需重复提交。'
                : '该官网已有申请，无需重复提交。',
            )}
          </p>
        </Card>
      )}
    </div>
  );
}
