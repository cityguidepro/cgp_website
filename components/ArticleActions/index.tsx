import { useTranslation } from 'next-i18next';
import { CgpNativeSelect, CgpTextarea } from '@/shared/cgp/controls';
import Button from '@/components/Button';
import { useEffect, useState } from 'react';
import { BookmarkSimple, Flag, ThumbsUp, UserMinus, UserPlus, X } from '@/components/icons';
import { interaction, moderation } from '@api';
import styles from './index.module.scss';

type Props = { articleId?: number; authorId?: number; contentKey?: string; compact?: boolean; mode?: 'engagement' | 'author'; showBlock?: boolean };
const stop = (event: React.SyntheticEvent) => { event.preventDefault(); event.stopPropagation(); };

export default function ArticleActions({ articleId, authorId, contentKey, compact = false, mode = 'engagement', showBlock = true }: Props) {
  const { t } = useTranslation('common');
  const [liked, setLiked] = useState(false); const [saved, setSaved] = useState(false);
  const [following, setFollowing] = useState(false); const [blocked, setBlocked] = useState(false);
  const [likes, setLikes] = useState(0); const [busy, setBusy] = useState('');
  const [reported, setReported] = useState(false); const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState<API.ReportReq['reason']>('spam'); const [details, setDetails] = useState('');

  useEffect(() => {
    if (!articleId && !authorId) return;
    if (articleId) interaction.getArticleSummary(articleId).then((r) => r.code === 0 && setLikes(r.data.like_count)).catch(() => undefined);
    interaction.getStatus(articleId || 0, authorId).then((r) => { if (r.code === 0) { setLiked(r.data.liked); setSaved(r.data.favorited); setFollowing(r.data.following); } }).catch(() => undefined);
  }, [articleId, authorId]);

  const run = async (name: string, action: (() => Promise<any>) | undefined, apply: (data?: any) => void) => {
    if (busy) return; if (!action) { apply(); return; } setBusy(name);
    try { const response = await action(); if (response.code === 0) apply(response.data); else window.alert(response.msg || '操作失败，请先登录'); }
    catch { window.alert('操作失败，请确认已经登录'); } finally { setBusy(''); }
  };
  const submitReport = async (event: React.FormEvent) => {
    stop(event); if (!details.trim()) return;
    if (!articleId) { setReported(true); setReportOpen(false); return; }
    await run('report', () => moderation.report({ target_type: 'article', target_id: articleId, reason, details: details.trim() }), () => { setReported(true); setReportOpen(false); });
  };

  return <>
    <div className={`${styles.actions} ${compact ? styles.compact : ''} ${mode === 'author' ? styles.authorActions : ''}`} data-content-key={contentKey} onClick={stop} onMouseDown={(e) => e.stopPropagation()}>
      {mode === 'engagement' && <>
        <button type="button" disabled={Boolean(busy)} className={liked ? styles.active : ''} onClick={(e) => { stop(e); run('like', articleId ? () => interaction.toggleLike(articleId) : undefined, (d) => { setLiked(d ? d.liked : !liked); setLikes(d ? d.count : likes + (liked ? -1 : 1)); }); }}><ThumbsUp weight={liked ? 'fill' : 'regular'} /><span>赞同{likes > 0 ? ` ${likes}` : ''}</span></button>
        <button type="button" disabled={Boolean(busy)} className={saved ? styles.active : ''} onClick={(e) => { stop(e); run('save', articleId ? () => interaction.toggleFavorite(articleId) : undefined, (d) => setSaved(d ? d.favorited : !saved)); }}><BookmarkSimple weight={saved ? 'fill' : 'regular'} /><span>{saved ? '已收藏' : '收藏'}</span></button>
        <button type="button" disabled={reported} className={reported ? styles.reported : ''} onClick={(e) => { stop(e); setReportOpen(true); }}><Flag weight={reported ? 'fill' : 'regular'} /><span>{reported ? '已举报' : '举报'}</span></button>
        {showBlock && <button type="button" className={blocked ? styles.reported : ''} onClick={(e) => { stop(e); run('block', authorId ? () => moderation.toggleBlock(authorId) : undefined, (d) => setBlocked(d ? d.blocked : !blocked)); }}><UserMinus weight={blocked ? 'fill' : 'regular'} /><span>{blocked ? '已屏蔽' : '屏蔽'}</span></button>}
      </>}
      {mode === 'author' && <button type="button" disabled={Boolean(busy)} className={following ? styles.active : ''} onClick={(e) => { stop(e); run('follow', authorId ? () => interaction.toggleFollow(authorId) : undefined, (d) => setFollowing(d ? d.following : !following)); }}><UserPlus weight={following ? 'fill' : 'regular'} /><span>{t(following ? '已关注' : '关注')}</span></button>}
    </div>
    {reportOpen && <div className={styles.modalBackdrop} onMouseDown={(e) => { stop(e); if (e.target === e.currentTarget) setReportOpen(false); }}>
      <form className={styles.modal} onSubmit={submitReport} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalTitle}><div><strong>举报内容</strong><span>请说明举报原因，管理员会进行审核</span></div><button type="button" aria-label="关闭" onClick={() => setReportOpen(false)}><X /></button></div>
        <label>举报类型<CgpNativeSelect value={reason} onChange={(e) => setReason(e.target.value as API.ReportReq['reason'])}><option value="spam">垃圾广告</option><option value="fraud">欺诈信息</option><option value="harassment">骚扰或攻击</option><option value="privacy">侵犯隐私</option><option value="illegal">违法内容</option><option value="copyright">版权问题</option><option value="other">其他</option></CgpNativeSelect></label>
        <label>具体原因<CgpTextarea required maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="请填写具体情况，帮助管理员快速处理" /></label>
        <div className={styles.modalFooter}>
          <Button type="button" onClick={() => setReportOpen(false)}>取消</Button>
          <Button type="submit" filled disabled={!details.trim() || Boolean(busy)}>提交举报</Button>
        </div>
      </form>
    </div>}
  </>;
}
