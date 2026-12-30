import { useGuestDialog } from '@/components/PostComments/useGuestDialog';
import { guest } from '@/utils/guest';
import { useAtomValue } from 'jotai';
import { userAtom } from '@/utils/store';
import { useEffect, useState } from 'react';
import type { Initial } from '@/components/PostComposer';
import PostComposer, { publicationTypes } from '@/components/PostComposer';
import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { ImageSquare, X } from '@/components/icons';
import { useSidebarExpanded } from '@/components/Dock/Layout';
import { article, img } from '@api';
import styles from './edit.module.scss';
import usePostTopics from '@/hooks/usePostTopics';
import { PillTab, PillTabs } from '@/components/PillTabs';
export default function CreatePost({ demand = false }: { demand?: boolean }) {
  const { modal, challenge } = useGuestDialog();
  const [pendingEdit, setPendingEdit] = useState(false);
  const router = useRouter();
  const { t } = useTranslation('common');
  const topics = usePostTopics();
  const sidebarExpanded = useSidebarExpanded();
  const user = useAtomValue(userAtom);
  const id = Number(router.query.guestEdit) || 0;
  const [initial, setInitial] = useState<Initial>();
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{
    password: string;
    link: string;
    pending: boolean;
  }>();
  const [notice, setNotice] = useState('');
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice('已复制');
    } catch {
      setNotice('请手动复制');
    }
  }
  useEffect(() => {
    let live = true;
    setError('');
    if (id)
      guest('read', { article_id: id })
        .then((post) => {
          if (live)
            setInitial({
              ...post,
              id: Number(post.id),
              post_status: Number(post.post_status),
              cate_id: Number(post.cate_id),
              article_content: post.article_content
                .replace(/<\/p>\s*<p>/g, '\n')
                .replace(/<[^>]*>/g, '')
                .replace(/&quot;/g, '"')
                .replace(/&#039;/g, "'")
                .replace(/&amp;/g, '&'),
              media: post.media.map((item: object) => ({
                ...item,
                type: 'image',
              })),
            });
        })
        .catch((e) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [id]);
  return (
    <div className={styles.shell}>
      {modal}
      <main
        className={`${styles.main} ${
          !sidebarExpanded ? styles.mainCollapsed : ''
        }`}
      >
        <div className={styles.heading}>
          {!demand && !receipt && !id && <Link href="/import/xiaohongshu" style={{color:"var(--ds-action)"}}>{t("xhsNav")}</Link>}
          <h1>{receipt ? '帖子已提交' : id ? '编辑帖子' : t(demand ? '发布需求' : '创建帖子')}</h1>
          <p>
            {!process.env.NEXT_PUBLIC_API_URL
              ? '社区发布服务尚未开放，可预览表单和标签，填写的内容不会保存。'
              : receipt
                ? '管理密码仅显示一次，请立即保存。'
                : id
                  ? '授权有效期为 15 分钟。'
                  : user
                    ? t(demand ? '发布后会显示在跨境电商发需求频道。' : '内容会保存到 CityGuidePro 后端，并显示在 Explore 信息流中。')
                    : t('免注册发布，提交后请保存管理密码。') + ' ' + t('登录后可长期管理帖子。')}
          </p>
        </div>

        {pendingEdit ? (
          <p role="status">修改已提交审核，通过后会重新公开。</p>
        ) : receipt ? (
          <div className={styles.receipt}>
            {receipt.pending && <p>待审核，通过后链接可公开访问。</p>}
            <p>
              <a href={receipt.link} target="_blank" rel="noreferrer">
                {receipt.link}
              </a>{' '}
              <button onClick={() => copy(receipt.link)}>复制链接</button>
            </p>
            <p>
              管理密码 <code>{receipt.password}</code>{' '}
              <button onClick={() => copy(receipt.password)}>复制密码</button>
            </p>
            <p role="status">{notice}</p>
          </div>
        ) : !router.isReady || (id && initial?.id !== id) ? (
          <p>{error || '正在读取帖子…'}</p>
        ) : (
          <PostComposer
            key={`${id}:${demand}`}
            defaultKind={demand ? 'demand' : 'post'}
            publishingDisabled={!process.env.NEXT_PUBLIC_API_URL}
            guestMode={!user || Boolean(id)}
            guestInitial={id ? initial : undefined}
            topics={topics}
            styles={styles}
            t={(key) => t(key)}
            cancel={<Link href={demand ? '/demands' : '/explore'}>{t('取消')}</Link>}
            icons={[
              <X key="x" size={15} />,
              <ImageSquare key="img" size={28} />,
            ]}
            types={(kind, set) => (
              <PillTabs label={t('帖子类型')}>
                {publicationTypes
                  .filter((k) => demand ? k.value === 'demand' : k.value !== 'industry')
                  .map((k) => (
                    <PillTab
                      key={k.value}
                      active={kind === k.value}
                      onClick={() => set(k.value)}
                    >
                      {t(k.label)}
                    </PillTab>
                  ))}
              </PillTabs>
            )}
            upload={async (file) => {
              if (!user || id)
                return (await guest('upload', {}, file)).ori_pic_id;
              const form = new FormData();
              form.append('module', 'pic');
              form.append('file', file);
              const res = await img.uploadImg(form);
              if (res.code) throw Error(res.msg || '上传失败');
              return res.data.ori_pic_id;
            }}
            submit={async (post) => {
              if (post.content_kind === 'industry')
                throw Error('请选择帖子类型');
              if (!user || id) {
                const result = await guest(id ? 'edit' : 'create', {
                  ...post,
                  article_id: id || undefined,
                  article_content: post.article_content
                    .replace(/<\/p>\s*<p>/g, '\n')
                    .replace(/<[^>]*>/g, '')
                    .replace(/&amp;/g, '&'),
                  ...(await challenge()),
                });
                if (id) {
                  if (result.pending) {
                    setPendingEdit(true);
                    return;
                  }
                  await router.push('/post/' + id);
                } else
                  setReceipt({
                    ...result,
                    link: location.origin + '/post/' + result.article_id + '/',
                  });
                return;
              }
              const res = await article.addArticle({
                ...post,
                content_kind: post.content_kind,
              });
              if (res.code) throw Error(res.msg || '发布失败');
              await router.push(
                {
                  post: '/post/' + res.data.article_id,
                  pal: '/pal',
                  demand: '/demands',
                  market: '/market',
                  property: '/real-estate',
                }[post.content_kind],
              );
            }}
          />
        )}
      </main>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
});
