import type { ReactNode } from 'react';
import { useTranslation } from 'next-i18next';
import ArticleActions from '@/components/ArticleActions';
import Badge from '@/components/Badge';
import OfficialBadge from '@/components/OfficialBadge';
import { AVATAR_URL } from '@/utils/constant';
import styles from './index.module.scss';

export default function ProfileHeader({
  author,
  source,
  actions,
}: {
  author: API.PublicUserInfo;
  source?: ReactNode;
  actions?: ReactNode;
}) {
  const { t } = useTranslation('common');
  const official = author.account_type === 'official';

  return (
    <header className={styles.profileHeader}>
      {author.cover && (
        <img
          className={styles.profileCover}
          src={author.cover}
          alt=""
          referrerPolicy="no-referrer"
        />
      )}
      <div className={styles.identity}>
        <img
          className={styles.profileAvatar}
          src={author.avatar || AVATAR_URL}
          alt=""
          referrerPolicy="no-referrer"
        />
        <div className={styles.identityText}>
          <div className={styles.identityTitle}>
            <h1>{author.nickname}</h1>
            {official ? (
              <OfficialBadge />
            ) : author.is_pro ? (
              <Badge icon="license">{t('持牌经纪')}</Badge>
            ) : (
              <Badge icon="cert">{t('实名认证')}</Badge>
            )}
          </div>
          {source && <small>{source}</small>}
          {author.introduction && <p>{author.introduction}</p>}
        </div>
        {(actions || official) && (
          <div className={styles.identityActions}>
            {official && (
              <ArticleActions
                mode="author"
                authorId={author.id}
                showBlock={false}
              />
            )}
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
