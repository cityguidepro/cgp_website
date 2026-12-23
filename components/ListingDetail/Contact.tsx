import { useRef } from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import type { DemoPost } from '@/utils/demo-posts';
import styles from './contact.module.scss';

export default function Contact({
  seller,
  contact,
  profile,
  comments,
}: {
  seller: boolean;
  contact?: DemoPost['contact'];
  profile?: string;
  comments?: boolean;
}) {
  const { t } = useTranslation('common');
  const dialog = useRef<HTMLDialogElement>(null);
  const title = t(seller ? '联系卖家' : '联系发起人');
  return (
    <div className={styles.mobile}>
      <div className={styles.bar}>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          {title}
        </button>
      </div>
      <dialog
        ref={dialog}
        className={styles.sheet}
        aria-label={title}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <section>
          <h2>{title}</h2>
          {contact?.phone && (
            <a href={'tel:' + contact.phone.replace(/[^+0-9]/g, '')}>
              {contact.phone}
            </a>
          )}
          {contact?.email && (
            <a
              href={
                'mailto:' +
                encodeURIComponent(contact.email).replace('%40', '@')
              }
            >
              {contact.email}
            </a>
          )}
          {contact?.wechat && (
            <p>
              {t('微信')} · {contact.wechat}
            </p>
          )}
          {!contact?.phone && !contact?.email && !contact?.wechat && (
            <p>{t('未提供直接联系方式')}</p>
          )}
          {profile && (
            <Link href={'/' + encodeURIComponent(profile)}>
              {t('查看发布者主页')}
            </Link>
          )}
          {comments && (
            <button
              type="button"
              onClick={() => {
                dialog.current?.close();
                const area = document.getElementById('comments');
                area?.querySelector('textarea')?.focus({ preventScroll: true });
                area?.scrollIntoView({ block: 'center' });
              }}
            >
              {t('在评论区公开留言')}
            </button>
          )}
          <button type="button" onClick={() => dialog.current?.close()}>
            {t('关闭')}
          </button>
        </section>
      </dialog>
    </div>
  );
}
