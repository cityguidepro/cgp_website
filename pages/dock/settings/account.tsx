import { useState, useRef, useEffect } from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import styles from '@/styles/settings.module.scss';
import Layout from '@/components/Dock/Settings';
import TextInput from '@/components/TextInput';
import Button from '@/components/Button';
import { Modal } from 'flowbite-react';
import { user } from '@api';
import useCurrentUser from '@/hooks/useCurrentUser';
import SettingsUserState from '@/components/SettingsUserState';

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
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState<'mobile' | 'email' | 'password' | null>(
    null,
  );
  const { t } = useTranslation('common');
  const { userInfo, loading, error, reload } = useCurrentUser();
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
    if (pwd.new.length < 8) {
      alert(t('密码至少需要 8 个字符'));
      return;
    }
    setSaving('password');
    user.updatePasswd({ password: pwd.new }).then((res) => {
      setSaving(null);
      if (res.code === 0) {
        alert('密码更新成功，请重新登录');
      } else {
        alert(res.msg);
      }
    });
  };
  useEffect(() => {
    ref.current = document.body;
    if (userInfo) {
      setMobile(userInfo.mobile || '');
      setEmail(userInfo.email || '');
    }
  }, [userInfo]);
  const saveMobile = async () => {
    if (!/^\+?[0-9 ()-]{7,20}$/.test(mobile))
      return alert(t('请输入有效手机号'));
    setSaving('mobile');
    const res = await user.updateMobile({ mobile });
    setSaving(null);
    alert(res.code === 0 ? t('手机号码更新成功') : res.msg);
  };
  const saveEmail = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return alert(t('请输入有效邮箱'));
    setSaving('email');
    const res = await user.updateEmail({ email });
    setSaving(null);
    alert(res.code === 0 ? t('电子邮箱更新成功') : res.msg);
  };
  if (!userInfo) {
    return <SettingsUserState loading={loading} error={error} retry={reload} />;
  }
  return (
    <Layout>
      <form className={styles.account}>
        <section>
          <h3 className={styles.title}>{t('手机号码')}</h3>
          <TextInput
            value={mobile}
            onUpdate={setMobile}
            placeholder={t('输入手机号码')}
          />
          <p className={styles.button}>
            <Button type="button" onClick={saveMobile}>
              {saving === 'mobile' ? t('保存中…') : t('绑定或更改手机')}
            </Button>
          </p>
        </section>

        <section>
          <h3 className={styles.title}>{t('电子邮箱')}</h3>
          <TextInput
            value={email}
            onUpdate={setEmail}
            placeholder="name@example.com"
          />
          <p className={styles.button}>
            <Button type="button" onClick={saveEmail}>
              {saving === 'email' ? t('保存中…') : t('绑定或更改邮箱')}
            </Button>
          </p>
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
              {saving === 'password' ? t('保存中…') : t('确定')}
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
