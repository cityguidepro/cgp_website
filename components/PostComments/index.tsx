import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowBendUpLeft, ChatCircle, Trash, X } from '@phosphor-icons/react';
import { interaction } from '@api';
import styles from './index.module.scss';

type Props = {
  articleId: number;
  currentUser: STORE.UserInfo;
  onCountChange?: (count: number) => void;
};

const formatTime = (timestamp: number) => {
  if (!timestamp) return '';
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp * 1000));
};

export default function PostComments({
  articleId,
  currentUser,
  onCountChange,
}: Props) {
  const [comments, setComments] = useState<API.CommentItem[]>([]);
  const [content, setContent] = useState('');
  const [replyTo, setReplyTo] = useState<API.CommentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const commentMap = useMemo(
    () => new Map(comments.map((comment) => [comment.id, comment])),
    [comments],
  );

  const loadComments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await interaction.getComments(articleId, 100);
      if (response.code === 0) {
        setComments(response.data.comment_list);
        onCountChange?.(response.data.comment_list.length);
      } else {
        setError(response.msg || '评论加载失败');
      }
    } catch {
      setError('暂时无法加载评论，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [articleId, onCountChange]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const submitComment = async (event: FormEvent) => {
    event.preventDefault();
    if (!currentUser) return;
    const value = content.trim();
    if (!value || submitting) return;

    setSubmitting(true);
    setError('');
    try {
      const response = await interaction.addComment({
        article_id: articleId,
        content: value,
        parent_id: replyTo?.id,
      });
      if (response.code === 0) {
        setContent('');
        setReplyTo(null);
        await loadComments();
      } else {
        setError(response.msg || '评论发布失败');
      }
    } catch {
      setError('评论发布失败，请检查网络连接');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteComment = async (comment: API.CommentItem) => {
    if (!window.confirm('确定删除这条评论吗？')) return;
    setError('');
    try {
      const response = await interaction.deleteComment(comment.id);
      if (response.code === 0) {
        if (replyTo?.id === comment.id) setReplyTo(null);
        await loadComments();
      } else {
        setError(response.msg || '评论删除失败');
      }
    } catch {
      setError('评论删除失败，请稍后重试');
    }
  };

  return (
    <section className={styles.comments} id="comments" aria-labelledby="comments-title">
      <header className={styles.header}>
        <div>
          <ChatCircle size={22} weight="fill" />
          <h2 id="comments-title">评论</h2>
          <span>{comments.length}</span>
        </div>
        <button type="button" onClick={loadComments} disabled={loading}>
          {loading ? '加载中' : '刷新'}
        </button>
      </header>

      {currentUser ? (
        <form className={styles.composer} onSubmit={submitComment}>
          <img src={currentUser.avatar || '/placeholder.svg'} alt="" />
          <div className={styles.composerBody}>
            {replyTo && (
              <div className={styles.replyTarget}>
                <span>回复 {replyTo.author_name}</span>
                <button type="button" onClick={() => setReplyTo(null)} aria-label="取消回复">
                  <X size={15} />
                </button>
              </div>
            )}
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder={replyTo ? `回复 ${replyTo.author_name}` : '写下你的评论…'}
              maxLength={2000}
              rows={3}
            />
            <div className={styles.composerFooter}>
              <span>{content.length}/2000</span>
              <button type="submit" disabled={!content.trim() || submitting}>
                {submitting ? '发布中…' : replyTo ? '发布回复' : '发布评论'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className={styles.loginPrompt}>
          <ChatCircle size={20} />
          <span>登录后参与讨论</span>
          <Link href={`/auth?next=${encodeURIComponent(`/post/${articleId}/#comments`)}`}>
            登录
          </Link>
        </div>
      )}

      {error && <p className={styles.error} role="alert">{error}</p>}

      <div className={styles.list} aria-live="polite">
        {loading && comments.length === 0 && (
          <div className={styles.state}>正在加载评论…</div>
        )}
        {!loading && comments.length === 0 && (
          <div className={styles.state}>
            <ChatCircle size={28} />
            <strong>还没有评论</strong>
            <span>成为第一个参与讨论的人。</span>
          </div>
        )}
        {comments.map((comment) => {
          const parent = comment.parent_id
            ? commentMap.get(comment.parent_id)
            : undefined;
          return (
            <article
              className={`${styles.comment} ${comment.parent_id ? styles.reply : ''}`}
              key={comment.id}
            >
              <Link href={`/${comment.author_domain || `user-${comment.user_id}`}`}>
                <img
                  src={comment.author_avatar_url || '/placeholder.svg'}
                  alt={comment.author_name}
                />
              </Link>
              <div className={styles.commentBody}>
                <div className={styles.meta}>
                  <Link href={`/${comment.author_domain || `user-${comment.user_id}`}`}>
                    <strong>{comment.author_name}</strong>
                  </Link>
                  <time dateTime={new Date(comment.create_time * 1000).toISOString()}>
                    {formatTime(comment.create_time)}
                  </time>
                </div>
                {parent && (
                  <span className={styles.replyingTo}>回复 @{parent.author_name}</span>
                )}
                <p>{comment.content}</p>
                <div className={styles.commentActions}>
                  <button
                    type="button"
                    onClick={() =>
                      currentUser
                        ? setReplyTo(comment)
                        : (window.location.href = `/auth?next=${encodeURIComponent(`/post/${articleId}/#comments`)}`)
                    }
                  >
                    <ArrowBendUpLeft size={15} /> 回复
                  </button>
                  {currentUser?.id === comment.user_id && (
                    <button
                      type="button"
                      className={styles.delete}
                      onClick={() => deleteComment(comment)}
                    >
                      <Trash size={15} /> 删除
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
