import { useState, useEffect } from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import Image from 'next/image';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useAtomValue, useSetAtom } from 'jotai';
import { userAtom } from '@/utils/store';
import { useTranslation } from 'next-i18next';
import styles from '@/styles/settings.module.scss';
import Layout from '@/components/Dock/Settings';
import Button from '@/components/Button';
import Select from '@/components/Select';
import TextInput from '@/components/TextInput';
import TextArea from '@/components/TextArea';
import { AVATAR_URL } from '@/utils/constant';
import { user, img } from '@api';

type Props = {};

export default function Profile() {
  const { t } = useTranslation('common');
  const userInfo = useAtomValue(userAtom);
  const setInfo = useSetAtom(userAtom);
  // const [currentFile, setCurrentFile] = useState<File>();
  const [form, setForm] = useState<API.SetUserInfoReq>({
    nickname: '',
    location: '',
    domain: '',
    introduction: '',
    language: '',
  });
  const handleInputChange = (value: string, key: keyof API.SetUserInfoReq) => {
    setForm({
      ...form,
      [key]: value,
    });
  };
  const handleAvatarError = () => {};
  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formData = new FormData();
    if (e.currentTarget.files) {
      const file = e.currentTarget.files[0];
      formData.append('file', file);
      formData.append('module', 'pic');
      // setCurrentFile(file);
      if (file) {
        img.uploadImg(formData).then((res) => {
          if (res.code === 0) {
            user
              .updateAvatar({
                pic_id: res.data.ori_pic_id,
              })
              .then(() => {
                setInfo({
                  ...userInfo!,
                  avatar: res.data.ori_url,
                });
              });
          } else {
            alert(res.msg);
          }
        });
      }
    }
  };
  const handleAvatarUpload = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => {
    e.preventDefault();
    const input = document.getElementById('upload-avatar') as HTMLInputElement;
    input.click();
  };
  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    user.setUserInfo(form).then((res) => {
      if (res.code === 0) {
        alert('更新成功');
        setInfo({
          ...userInfo!,
          ...form,
        });
      } else {
        alert(res.msg);
      }
    });
  };
  useEffect(() => {
    if (userInfo) {
      setForm({
        nickname: userInfo.nickname,
        location: userInfo.location,
        domain: userInfo.domain,
        introduction: userInfo.introduction,
        language: userInfo.language,
      });
    }
  }, []);
  if (!userInfo) {
    return null;
  }
  return (
    <Layout>
      <div className={styles.forms}>
        <form encType="multipart/form-data">
          <h3>{t('头像')}</h3>
          <div className={styles.avatar}>
            <label htmlFor="upload-avatar">
              <Image
                alt="avatar"
                width={46}
                height={46}
                src={userInfo.avatar || AVATAR_URL}
                onError={handleAvatarError}
              />
              <input
                type="file"
                accept="image/*"
                id="upload-avatar"
                name="avatar"
                onChange={handleUpload}
              />
            </label>
            <Button onClick={handleAvatarUpload}>{t('上传')}</Button>
          </div>
        </form>

        <form onSubmit={handleSubmit}>
          <section>
            <h3>{t('用户名')}</h3>
            <TextInput
              onUpdate={(value) => handleInputChange(value, 'nickname')}
              value={form.nickname}
            />
          </section>

          <section>
            <h3>{t('特别域名')}</h3>
            <div className={styles.domain}>
              <TextInput
                label="https://cityguidepro.com/"
                onUpdate={(value) => handleInputChange(value, 'domain')}
                value={form.domain}
              />
            </div>
          </section>

          <section>
            <h3>{t('简介')}</h3>
            <TextArea
              onUpdate={(value) => handleInputChange(value, 'introduction')}
              value={form.introduction}
            />
          </section>

          <section>
            <h3>{t('地址')}</h3>
            <TextInput
              onUpdate={(value) => handleInputChange(value, 'location')}
              value={form.location}
            />
          </section>

          <section>
            <h3>{t('语言')}</h3>
            <Select
              fullWidth
              value={form.language}
              onChange={(value) => handleInputChange(value, 'language')}
              options={[
                { text: '简体中文', value: 'zh-cn' },
                { text: 'English', value: 'en' },
              ]}
            />
          </section>

          <section className={styles.actions}>
            <Button filled type="submit">
              {t('确认更新')}
            </Button>
          </section>
        </form>
      </div>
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
