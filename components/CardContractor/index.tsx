import React from 'react';
import { useTranslation } from 'next-i18next';
import classnames from 'classnames';
import ProjectGallery from '@/components/ProjectGallery';
import ContractorBasicInfo from '@/components/ContractorBasicInfo';
import Button from '@/components/Button';
import styles from './index.module.scss';

type Props = {
  actionButton?: boolean;
  projects?: boolean;
};

const CardAgent: React.FC<Props> = ({
  actionButton = false,
  projects = false,
}) => {
  const data = {
    // test data to be removed
    avatar: '',
    name: '郭师傅Mike',
    rate: 4,
    comments: 2,
  };
  const { t } = useTranslation('common');
  return (
    <div className={styles.contractor}>
      <ContractorBasicInfo data={data} />
      {projects ? (
        <div className="projects">
          <ProjectGallery />
        </div>
      ) : null}
      {actionButton && (
        <div className="action-buttons">
          <Button>{t(`电话联系`)}</Button>
          <Button filled>{t(`获取报价`)}</Button>
        </div>
      )}
    </div>
  );
};

export default CardAgent;
