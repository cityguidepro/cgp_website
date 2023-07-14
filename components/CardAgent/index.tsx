import React from 'react';
import { useTranslation } from 'next-i18next';
import AgentBasicInfo from '@/components/AgentBasicInfo';
import Button from '@/components/Button';
import styles from './index.module.scss';
// import { Buildings, PhoneCall } from '@phosphor-icons/react';
import PhoneCall from '@phosphor-icons/react/dist/icons/PhoneCall';
import Buildings from '@phosphor-icons/react/dist/icons/Buildings';

type Props = {
  actionButton?: boolean;
  contact?: boolean;
};

const CardAgent: React.FC<Props> = ({
  actionButton = false,
  contact = false,
}) => {
  const { t } = useTranslation('common');
  const data = {
    // test data to be removed
    avatar: '',
    nickname: '郭师傅Mike',
    rate: 4,
    comments: 2,
    is_pro: false,
    location: '',
    phone: '',
  };
  return (
    <div className={styles.agent}>
      <AgentBasicInfo data={data} />
      <footer>
        {contact && (
          <ul className="contact">
            <li>
              <Buildings size={16} />
              <span>{data.location}</span>
            </li>
            <li>
              <PhoneCall size={16} />
              <span>
                <a href="tel:{data.phone}">{data.phone}</a>
              </span>
            </li>
          </ul>
        )}
        {actionButton && (
          <div className="action-buttons">
            <Button>{t(`电话联系`)}</Button>
            <Button filled>{t(`预约看房`)}</Button>
          </div>
        )}
      </footer>
    </div>
  );
};

export default CardAgent;
