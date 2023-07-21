import { useState } from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useAtomValue } from 'jotai';
import { userAtom } from '@/utils/store';
import { useTranslation } from 'next-i18next';
import styles from '@/styles/settings.module.scss';
import Layout from '@/components/Dock/Settings';
import TextInput from '@/components/TextInput';
import Button from '@/components/Button';

type Props = {};

export default function Account() {
  const [flag, setFlag] = useState({
    showPhone: false,
    showEmail: false,
    showPwd: false,
  });
  const { t } = useTranslation('common');
  const userInfo = useAtomValue(userAtom);
  if (!userInfo) {
    return null;
  }
  return (
    <Layout>
      <form className={styles.account}>
        <section>
          <h3 className={styles.title}>{t('手机号码')}</h3>
          <TextInput
            readOnly
            value={`${userInfo.country_code} ${userInfo.mobile}`}
          />
          {/*
          <p className={styles.button}>
            <Button onClick={() => (flag.showPhone = true)}>
              {t('更改手机')}
            </Button>
          </p>
          */}
        </section>

        <section>
          <h3 className={styles.title}>{t('电子邮箱')}</h3>
          <TextInput readOnly value={userInfo.email} />
          {/*
          <p className={styles.button}>
            <Button onClick={() => (flag.showEmail = true)}>
              {t('更改邮箱')}
            </Button>
          </p>
          */}
        </section>

        <section>
          <h3 className={styles.title}>{t('密码')}</h3>
          <p className={styles.paasword}>{t('已设置，可通过帐户密码登录')}</p>
          <p className={styles.button}>
            <Button onClick={() => (flag.showPwd = true)}>
              {t('更改密码')}
            </Button>
          </p>
        </section>

        <section>
          <h3 className={styles.title}>{t('绑定微信密码')}</h3>
          <TextInput value="cityguidepro@qq.com" readOnly />
          <p className={styles.button}>
            <Button>{t('解绑微信')}</Button>
          </p>
        </section>
      </form>
    </Layout>
  );
}

// This gets called on every request
export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
}) => ({
  props: {
    ...(await serverSideTranslations(locale ?? 'en', ['common'])),
  },
});
