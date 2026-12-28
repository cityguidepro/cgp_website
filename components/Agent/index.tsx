import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import styles from './index.module.scss';
import { useAtomValue } from 'jotai';
import { proAtom, userAtom } from '@/utils/store';
import { getDemoProfile } from '@/utils/demo-users';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import { user } from '@api';
import {
  ArrowSquareOut,
  PhoneCall,
  SealCheck as CircleWavyCheck,
  TrafficSign,
} from '@/components/icons';
import RedNoteProfile from './RedNoteProfile';
import { redNoteId } from '@/utils/rednote';
import ArticleActions from '@/components/ArticleActions';
import AgentBasicInfo from '@/components/AgentBasicInfo';
import Button from '@/components/Button';
import TabContainer from '@/components/TabContainer';
import Cases from './Cases';
import Moments from './Moments';
import Comments from './Comments';
import { PillTab, PillTabs } from '@/components/PillTabs';

type Props = {};
type TTab = '#cases' | '#moments' | '#comments';

const Tabs = () => {
  const { t } = useTranslation('common');
  const router = useRouter();
  const [current, setCurrent] = useState('#moments');
  const list = [
    { href: '#moments', name: t('动态') },
    { href: '#cases', name: t('项目案例') },
    { href: '#comments', name: t('客户评论') },
  ];
  useEffect(() => {
    if (router.asPath.indexOf('#') > 0) {
      setCurrent(`#${(router.asPath as string).split('#')[1]}`);
    }
  }, [router]);
  return (
    <div>
      <div className="block">
        <PillTabs label={t('个人主页内容')}>
          {list.map((tab) => (
            <PillTab
              key={tab.name}
              href={tab.href}
              active={current === tab.href}
              onClick={() => setCurrent(tab.href)}
            >
              {tab.name}
            </PillTab>
          ))}
        </PillTabs>
        <div>
          {current === '#cases' && <Cases />}
          {current === '#moments' && <Moments />}
          {current === '#comments' && <Comments />}
        </div>
      </div>
    </div>
  );
};

const Agent: React.FC<Props> = () => {
  const { t } = useTranslation('common');
  const userData = useAtomValue(userAtom);
  const proData = useAtomValue(proAtom);
  const router = useRouter();
  const routeDomain = String(router.query.user || 'vincent');
  const isOwnProfile =
    (userData?.domain || userData?.nickname || '').toLowerCase() === routeDomain.toLowerCase();
  const [publicProfile, setPublicProfile] = useState<API.PublicProfileResp | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  useEffect(() => {
    if (!router.isReady) return;
    if (isOwnProfile && userData) {
      setPublicProfile({ user: userData, pro: proData || {} });
      setProfileLoading(false);
      return;
    }
    setProfileLoading(true);
    let current = true;
    user.getPublicProfile(routeDomain).then((response) => {
      if (!current) return;
      if (response.code === 0) setPublicProfile(response.data);
      else if (DEMO_CONTENT_ENABLED) setPublicProfile({ user: getDemoProfile(routeDomain) as API.PublicUserInfo, pro: {} });
      else setPublicProfile(null);
    }).catch(() => {
      if (current) setPublicProfile(null);
    }).finally(() => {
      if (current) setProfileLoading(false);
    });
    return () => { current = false; };
  }, [isOwnProfile, proData, routeDomain, router.isReady, userData]);
  if (profileLoading) return <div className={styles.profileState}>{t('加载中')}</div>;
  if (!publicProfile) return <div className={styles.profileState}><strong>{t('用户资料加载失败')}</strong><Link href="/explore">{t('首页')}</Link></div>;
  const displayUser = publicProfile.user;
  const external = displayUser.account_type === 'official' && redNoteId(displayUser.domain);
  if (external) return <RedNoteProfile key={displayUser.id} author={displayUser} external={external} />;
  const displayPro = publicProfile.pro;
  return (
    <div className={styles.wrapper}>
      <aside className={styles.aside}>
        <section className={styles.focused}>
          {displayUser.account_type==='official' && displayUser.cover && <img src={displayUser.cover} alt="" style={{width:'100%',aspectRatio:'3/1',objectFit:'cover'}}/>}
          <AgentBasicInfo data={displayUser} />
          {displayUser.account_type==='official' && <ArticleActions mode="author" authorId={displayUser.id} showBlock={false}/>}
          {/*
          <div className={styles.actions}>
            <Button filled>{t('预约看房')}</Button>
            <Button>{t('关注')}</Button>
            <Button>{t('分享')}</Button>
          </div>
          */}
        </section>

        <section className={styles.profile}>
          <ul>
            <li>
              <h6>{t('简介')}</h6>
              <p>{displayUser.introduction}</p>
            </li>
            {/*
            <li>
              <h6>{t('服务区域')}</h6>
              <p>San Francisco, San Rafael, Novato</p>
            </li>
            */}
            {displayUser.is_pro > 0 && (
              <li>
                <h6>{t('服务类别')}</h6>
                <div className={styles.tags}>
                  <span>{t('租房')}</span>
                  <span>{t('买房')}</span>
                  <span>{t('卖房')}</span>
                </div>
              </li>
            )}
            {displayUser.is_pro > 0 && (
              <li>
                <h6>{t('服务语言')}</h6>
                <div className={styles.tags}>
                  {displayPro?.service_language?.includes('en') && (
                    <span>{t('英文')}</span>
                  )}
                  {displayPro?.service_language?.includes('chinese') && (
                    <span>{t('普通话')}</span>
                  )}
                  {displayPro?.service_language?.includes('cantonese') && (
                    <span>{t('广东话')}</span>
                  )}
                </div>
              </li>
            )}
            {displayUser.is_pro > 0 && (
              <li>
                <h6>{t("Licensee's Number")}</h6>
                <p>{displayPro?.license_number}</p>
              </li>
            )}
            {displayUser.is_pro > 0 && (
              <li>
                <h6>{t("Licensee's Legal Name")}</h6>
                <p>{displayPro?.license_legal_name}</p>
              </li>
            )}
          </ul>
        </section>

        {displayUser.is_pro > 0 && (
          <section className={styles.contact}>
            <ul>
              <li>
                <span>
                  <PhoneCall />
                </span>
                <span>{displayPro?.contact_number}</span>
              </li>
              <li>
                <span>
                  <TrafficSign />
                </span>
                <span>{displayPro?.contact_address}</span>
              </li>
              {/*
            <li>
            <span>
                <CircleWavyCheck />
              </span>
              <span>License Number 2705054089</span>
              </li>
            */}
            </ul>
          </section>
        )}

        {displayUser.is_pro > 0 && (
          <section className={styles.social}>
            <ul>
              <li>
                <span>
                  <ArrowSquareOut />
                </span>
                <a target="_blank" rel="noreferrer" href={displayPro?.persion_domain}>
                  {displayPro?.persion_domain}
                </a>
              </li>
              {/*
            <li>
              <span>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <mask
                    id="mask0_2414_27128"
                    style={{ maskType: 'alpha' }}
                    maskUnits="userSpaceOnUse"
                    x="2"
                    y="2"
                    width="21"
                    height="21"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M2.00195 2.00122H22.002V22.0024H2.00195V2.00122Z"
                      fill="white"
                    />
                  </mask>
                  <g mask="url(#mask0_2414_27128)">
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M22 12.0611C22 6.50451 17.5229 2 12 2C6.47715 2 2 6.50451 2 12.0611C2 17.0829 5.65686 21.2452 10.4375 22V14.9694H7.89844V12.0611H10.4375V9.84452C10.4375 7.32296 11.9304 5.93012 14.2146 5.93012C15.3087 5.93012 16.4531 6.12663 16.4531 6.12663V8.60261H15.1921C13.9499 8.60261 13.5625 9.37816 13.5625 10.1738V12.0611H16.3359L15.8926 14.9694H13.5625V22C18.3431 21.2452 22 17.0829 22 12.0611Z"
                      fill="#1877F2"
                    />
                  </g>
                </svg>
              </span>
              <span>Facebook</span>
            </li>
            <li>
              <span>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <mask
                    id="mask0_2414_27133"
                    style={{ maskType: 'alpha' }}
                    maskUnits="userSpaceOnUse"
                    x="2"
                    y="2"
                    width="21"
                    height="21"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M2.00195 2.00122H22.002V22.0024H2.00195V2.00122Z"
                      fill="white"
                    />
                  </mask>
                  <g mask="url(#mask0_2414_27133)">
                    <circle cx="12" cy="12" r="10" fill="#4DBC15" />
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M13.6667 17H17V11.2447L10.3333 9.33333V7H8V17H11.3333V13.6667H13.6667V17Z"
                      fill="white"
                    />
                  </g>
                </svg>
              </span>
              <span>Houzz</span>
            </li>
            <li>
              <span>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <mask
                    id="mask0_2414_27139"
                    style={{ maskType: 'alpha' }}
                    maskUnits="userSpaceOnUse"
                    x="2"
                    y="2"
                    width="21"
                    height="21"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M2.00195 2.00122H22.002V22.0024H2.00195V2.00122Z"
                      fill="white"
                    />
                  </mask>
                  <g mask="url(#mask0_2414_27139)">
                    <circle cx="12" cy="12" r="10" fill="#D32323" />
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M8.11124 11.3663L10.751 12.6535C11.2586 12.9011 11.1802 13.6479 10.632 13.7845L7.78264 14.4951C7.42724 14.5837 7.07624 14.3385 7.03424 13.9745C6.94464 13.1961 7.03324 12.4275 7.27244 11.7157C7.38864 11.3701 7.78344 11.2063 8.11124 11.3663Z"
                      fill="white"
                    />
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M9.16818 16.8003L11.133 14.6179C11.511 14.1981 12.2072 14.4793 12.1874 15.0439L12.085 17.9797C12.0722 18.3457 11.74 18.6165 11.379 18.5557C10.6198 18.4283 9.90178 18.1349 9.27478 17.7043C8.97358 17.4973 8.92378 17.0719 9.16818 16.8003Z"
                      fill="white"
                    />
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M13.8268 13.8961L16.6194 14.8037C16.967 14.9167 17.1366 15.3101 16.979 15.6399C16.6514 16.3263 16.1762 16.9395 15.5826 17.4295C15.3002 17.6625 14.8772 17.5941 14.6832 17.2835L13.1266 14.7923C12.8272 14.3133 13.2894 13.7217 13.8268 13.8961Z"
                      fill="white"
                    />
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M16.667 12.1147L13.844 12.9241C13.301 13.0797 12.8598 12.4723 13.1756 12.0041L14.818 9.56929C15.022 9.26689 15.4458 9.21129 15.7194 9.45249C16.2822 9.94929 16.7434 10.5707 17.0548 11.2897C17.2006 11.6259 17.0192 12.0137 16.667 12.1147Z"
                      fill="white"
                    />
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M10.0704 5.26451C9.56224 5.40051 9.07744 5.58051 8.61924 5.79911C8.30124 5.95071 8.18104 6.34231 8.35724 6.64751L11.1164 11.4265C11.4258 11.9627 12.2454 11.7431 12.2454 11.1241V5.60571C12.2454 5.25331 11.9456 4.97411 11.5942 5.00191C11.0882 5.04171 10.5784 5.12831 10.0704 5.26451Z"
                      fill="white"
                    />
                  </g>
                </svg>
              </span>
              <span>Yelp</span>
            </li>
            */}
            </ul>
          </section>
        )}
      </aside>

      <div className={styles.main}>
        <Tabs />
      </div>
    </div>
  );
};

export default Agent;
