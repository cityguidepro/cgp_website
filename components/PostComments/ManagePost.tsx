import { CgpInput } from '@/shared/cgp/controls';
import Dialog from '@/components/Dialog';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { guest } from '@/utils/guest';
import styles from './index.module.scss';

export default function ManagePost({ id }: { id: number }) {
  const [info, setInfo] = useState<{
    guest: boolean;
    owner: boolean;
    managed: boolean;
    remaining: number;
  }>();
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let live = true;
    guest('status', { article_id: id })
      .then((data) => {
        if (live) setInfo(data);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [id]);
  useEffect(() => {
    if (!info?.managed) return;
    const timer = setTimeout(() => {
      setInfo({ ...info, managed: false, owner: false });
      setError('授权已过期，请重新验证管理密码。');
    }, info.remaining * 1000);
    return () => clearTimeout(timer);
  }, [info]);
  if (!info?.guest) return null;
  return (
    <div className={styles.manageEntry}>
      <button type="button" onClick={() => dialog.current?.showModal()}>
        Manage Post · 管理帖子
      </button>
      <Dialog aria-label="管理帖子"
        onClose={() => setDeleting(false)}
        ref={dialog}
        className={styles.manage}
      >
        <h2>管理帖子</h2>
        {info.managed ? (
          <div>
            {deleting ? (
              <p>确定删除这篇帖子吗？删除后将不再公开显示。</p>
            ) : (
              <>
                <p>已获得此帖的临时管理权限，可用访客身份作为楼主回复。</p>
                <Link href={'/dock/publications/edit?guestEdit=' + id}>
                  编辑帖子
                </Link>
              </>
            )}
            <button
              onClick={async () => {
                if (!deleting) {
                  setDeleting(true);
                  return;
                }
                try {
                  await guest('delete', { article_id: id, confirm: true });
                  location.assign('/explore/');
                } catch (e) {
                  setDeleting(false);
                  setInfo({ ...info, managed: false });
                  setError((e as Error).message);
                }
              }}
            >
              {deleting ? '确认删除' : '删除帖子'}
            </button>
          </div>
        ) : (
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const password = new FormData(form).get('password');
              form.reset();
              try {
                await guest('verify', { article_id: id, password });
                setInfo({
                  ...info,
                  managed: true,
                  owner: true,
                  remaining: 900,
                });
                setError('');
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            <label>
              管理密码
              <CgpInput
                name="password"
                type="password"
                autoComplete="off"
                required
                maxLength={24}
              />
            </label>
            <button>验证</button>
          </form>
        )}
        {error && <p role="alert">{error}</p>}
        <button
          onClick={() => {
            dialog.current?.querySelector('form')?.reset();
            dialog.current?.close();
          }}
        >
          关闭
        </button>
      </Dialog>
    </div>
  );
}
