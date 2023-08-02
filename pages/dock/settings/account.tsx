import { useState, useRef, useEffect } from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { md5 } from 'hash-wasm';
import { useAtomValue } from 'jotai';
import { userAtom } from '@/utils/store';
import { useTranslation } from 'next-i18next';
import styles from '@/styles/settings.module.scss';
import Layout from '@/components/Dock/Settings';
import TextInput from '@/components/TextInput';
import Button from '@/components/Button';
import { Modal } from 'flowbite-react';
import { user } from '@api';

type Props = {};

export default function Account() {
  const ref = useRef<HTMLElement | null>(null);
  const [flag, setFlag] = useState({
    showPhone: false,
    showEmail: false,
    showPwd: false,
  });
  const [pwd, setPwd] = useState({
    new: '',
    confirm: '',
  });
  const { t } = useTranslation('common');
  const userInfo = useAtomValue(userAtom);
  const handleChangePwd = () => {
    setFlag({
      ...flag,
      showPwd: true,
    });
  };
  const handleChangePwdHide = () => {
    setFlag({
      ...flag,
      showPwd: false,
    });
  };
  const handlePwdChange = (value: string, key: 'new' | 'confirm') => {
    setPwd({
      ...pwd,
      [key]: value,
    });
  };
  const submitModifyPwd = async () => {
    if (!pwd.new || !pwd.confirm) {
      return;
    }
    if (pwd.new !== pwd.confirm) {
      alert(t('两次输入的密码不一致'));
      return;
    }
    const encryptedPwd = await md5(pwd.new);
    user.updatePasswd({ password: encryptedPwd }).then((res) => {
      if (res.code === 0) {
        alert('更新成功');
      } else {
        alert(res.msg);
      }
    });
  };
  useEffect(() => {
    ref.current = document.body;
  }, []);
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
            <Button type="button" onClick={handleChangePwd}>
              {t('更改密码')}
            </Button>
          </p>
        </section>

        {/*
        <section>
          <h3 className={styles.title}>{t('绑定微信密码')}</h3>
          <TextInput value="cityguidepro@qq.com" readOnly />
          <p className={styles.button}>
            <Button>{t('解绑微信')}</Button>
          </p>
        </section>
        */}
      </form>
      <div id="pwdModalRoot" />
      <Modal
        show={flag.showPwd}
        size={'md'}
        onClose={handleChangePwdHide}
        root={ref.current || undefined}
      >
        <Modal.Header>更改密码</Modal.Header>
        <Modal.Body>
          <div className="mb-5">
            <TextInput
              placeholder={t('输入新密码')}
              value={pwd.new}
              onUpdate={(value) => handlePwdChange(value, 'new')}
            />
          </div>
          <div className="mb-5">
            <TextInput
              placeholder={t('请再次输入新密码')}
              value={pwd.confirm}
              onUpdate={(value) => handlePwdChange(value, 'confirm')}
            />
          </div>
          <div className={styles.controls}>
            <Button onClick={handleChangePwdHide}>取消</Button>
            <Button filled onClick={submitModifyPwd}>
              确定
            </Button>
          </div>
        </Modal.Body>
      </Modal>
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
