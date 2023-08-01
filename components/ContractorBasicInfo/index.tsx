import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import avatarContractor from '@/public/demo-avatar-contractor.png';
import Rating from '@/components/Rating';
import Badge from '@/components/Badge';
import styles from './index.module.scss';

type Props = {
  data: {
    avatar: string;
    name: string;
    rate: number;
    comments: number;
  };
};

const ContractorBasicInfo: React.FC<Props> = ({ data }) => {
  const { t } = useTranslation('common');
  const router = useRouter();
  return (
    <div className={styles.basic}>
      <Link href="/agent">
        <Image
          className={styles.avatar}
          src={avatarContractor}
          alt={data.name}
        />
      </Link>
      <div className={styles.info}>
        <p className={styles.name}>
          <span onClick={() => router.push('/agent')}>{data.name}</span>
        </p>
        <div className={styles.rating}>
          <Rating value={data.rate} />
          <span className={styles.count}>
            {data.comments || 0} {t('条评论')}
          </span>
        </div>
        <div className={styles.badges}>
          <Badge icon="license">{t('持牌经纪')}</Badge>
          <Badge icon="cert">{t('实名认证')}</Badge>
        </div>
      </div>
    </div>
  );
};

export default ContractorBasicInfo;
