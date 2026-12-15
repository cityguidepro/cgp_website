import OfficialBadge from '@/components/OfficialBadge';
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import Rating from '@/components/Rating';
import Badge from '@/components/Badge';
import styles from './index.module.scss';
import { AVATAR_URL } from '@/utils/constant';

type Props = {
  data: {
    account_type?:string;
    avatar?: string;
    nickname?: string;
    rate?: number;
    comments?: number;
    is_pro?: boolean | number;
  };
};

const AgentBasicInfo: React.FC<Props> = ({ data }) => {
  const { t } = useTranslation('common');
  const router = useRouter();
  return (
    <div className={styles.basic}>
      <Link href={router.asPath}>
        <img className={styles.avatar} src={data.avatar || AVATAR_URL} alt={data.nickname} />
      </Link>
      <div className={styles.info}>
        <p className={styles.name}>
          <span>{data.nickname}{data.account_type==="official" && <OfficialBadge/>}</span>
        </p>
        {/*
        <div className={styles.rating}>
          <Rating value={data.rate} />
          <span className={styles.count}>
            {data.comments || 0} {t('条评论')}
          </span>
        </div>
        */}
        <div className={styles.badges}>
          {data.account_type==="official" ? null : data.is_pro ? (
            <Badge icon="license">{t('持牌经纪')}</Badge>
          ) : (
            <Badge icon="cert">{t('实名认证')}</Badge>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentBasicInfo;
