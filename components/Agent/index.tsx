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
import { ArrowSquareOut, PhoneCall, TrafficSign } from '@/components/icons';
import RedNoteProfile from './RedNoteProfile';
import { redNoteId } from '@/utils/rednote';
import ProfileHeader from './ProfileHeader';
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
    (userData?.domain || userData?.nickname || '').toLowerCase() ===
    routeDomain.toLowerCase();
  const [publicProfile, setPublicProfile] =
    useState<API.PublicProfileResp | null>(null);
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
    user
      .getPublicProfile(routeDomain)
      .then((response) => {
        if (!current) return;
        if (response.code === 0) setPublicProfile(response.data);
        else if (DEMO_CONTENT_ENABLED)
          setPublicProfile({
            user: getDemoProfile(routeDomain) as API.PublicUserInfo,
            pro: {},
          });
        else setPublicProfile(null);
      })
      .catch(() => {
        if (current) setPublicProfile(null);
      })
      .finally(() => {
        if (current) setProfileLoading(false);
      });
    return () => {
      current = false;
    };
  }, [isOwnProfile, proData, routeDomain, router.isReady, userData]);
  if (profileLoading)
    return <div className={styles.profileState}>{t('加载中')}</div>;
  if (!publicProfile)
    return (
      <div className={styles.profileState}>
        <strong>{t('用户资料加载失败')}</strong>
        <Link href="/explore">{t('首页')}</Link>
      </div>
    );
  const displayUser = publicProfile.user;
  const external =
    displayUser.account_type === 'official' && redNoteId(displayUser.domain);
  if (external)
    return (
      <RedNoteProfile
        key={displayUser.id}
        author={displayUser}
        external={external}
      />
    );
  const displayPro = publicProfile.pro;
  return (
    <div className={styles.profilePage}>
      <ProfileHeader author={displayUser} />
      <div className={styles.wrapper}>
        {displayUser.is_pro > 0 && (
          <aside className={styles.aside}>
            <section className={styles.profile}>
              <ul>
                <li>
                  <h6>{t('服务类别')}</h6>
                  <div className={styles.tags}>
                    <span>{t('租房')}</span>
                    <span>{t('买房')}</span>
                    <span>{t('卖房')}</span>
                  </div>
                </li>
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
                <li>
                  <h6>{t("Licensee's Number")}</h6>
                  <p>{displayPro?.license_number}</p>
                </li>
                <li>
                  <h6>{t("Licensee's Legal Name")}</h6>
                  <p>{displayPro?.license_legal_name}</p>
                </li>
              </ul>
            </section>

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
              </ul>
            </section>

            <section className={styles.social}>
              <ul>
                <li>
                  <span>
                    <ArrowSquareOut />
                  </span>
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={displayPro?.persion_domain}
                  >
                    {displayPro?.persion_domain}
                  </a>
                </li>
              </ul>
            </section>
          </aside>
        )}

        <div className={styles.main}>
          <Tabs />
        </div>
      </div>
    </div>
  );
};

export default Agent;
