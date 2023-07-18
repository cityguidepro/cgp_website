import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import Image from 'next/image';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useAtomValue } from 'jotai';
import { userAtom } from '@/utils/store';
import { useTranslation } from 'next-i18next';
import styles from '@/styles/settings.module.scss';
import Layout from '@/components/Dock/Settings';
import Button from '@/components/Button';
import Select from '@/components/Select';
import TextInput from '@/components/TextInput';
import TextArea from '@/components/TextArea';
import { AVATAR_URL } from '@/utils/constant';

type Props = {};

export default function Profile() {
  const { t } = useTranslation('common');
  const userInfo = useAtomValue(userAtom);
  const handleAvatarError = () => {};
  const handleUpload = () => {};
  const handleAvatarUpload = () => {};
  const handleSubmit = () => {};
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
              {/* <input type="file" accept="image/*" id="upload-avatar" bind:this={file} name="avatar" onChange={handleUpload} /> */}
            </label>
            <Button onClick={handleAvatarUpload}>{t('上传')}</Button>
          </div>
        </form>

        <form onSubmit={handleSubmit}>
          <section>
            <h3>{t('用户名')}</h3>
            <TextInput value={userInfo.nickname} />
          </section>

          <section>
            <h3>{t('特别域名')}</h3>
            <div className={styles.domain}>
              <TextInput
                label="https://cityguidepro.com/"
                value={userInfo.domain}
              />
            </div>
          </section>

          <section>
            <h3>{t('简介')}</h3>
            <TextArea value={userInfo.introduction} />
          </section>

          <section>
            <h3>{t('语言')}</h3>
            <Select
              fullWidth
              value={userInfo.language}
              onChange={(e) => {}}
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
