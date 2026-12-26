import { CgpChoiceInput } from '@/shared/cgp/controls';
import { useState, useEffect } from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import classNames from 'classnames';
import { useAtomValue, useSetAtom } from 'jotai';
import { proAtom, store } from '@/utils/store';
import { useTranslation } from 'next-i18next';
import Layout from '@/components/Dock/Settings';
import TextInput from '@/components/TextInput';
import Button from '@/components/Button';
import Select from '@/components/Select';
import styles from '@/styles/settings.module.scss';
import { user } from '@api';

type Props = {};

const languageOption = [
  {
    value: 'en',
    name: '英文',
  },
  {
    value: 'chinese',
    name: '普通话',
  },
  {
    value: 'cantonese',
    name: '广东话',
  },
];

export default function Detail() {
  const { t } = useTranslation('common');
  const proInfo = useAtomValue(proAtom);
  const setInfo = useSetAtom(proAtom);
  const [form, setForm] = useState<STORE.ProInfo>(proInfo);
  const [languageList, setLanguageList] = useState<string[]>([]);
  const handleInputChange = (value: string, key: keyof API.SetProInfoReq) => {
    setForm({
      ...form!,
      [key]: value,
    });
  };
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('e: ', e.currentTarget.value);
    const { value, checked } = e.currentTarget;
    let list = [...languageList];
    if (checked) {
      list = [...list, value];
    } else {
      list = list.filter((item) => item !== value);
    }
    setLanguageList(list);
  };
  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (form?.persion_domain.indexOf('http') !== 0) {
      alert('个人网站格式错误，请以 http:// 或 https:// 开头');
      return;
    }
    const data = {
      ...form!,
      service_language: languageList.join(','),
    };
    await user.setProInfo(data).then((res) => {
      console.log('res: ', res);
      if (res.code === 0) {
        alert('更新成功');
        setInfo(data);
      }
    });
  };
  useEffect(() => {
    if (proInfo) {
      setLanguageList(proInfo.service_language.split(','));
    }
    /*
    user.getProInfo().then((res) => {
      if (res.code === 0) {
        setInfo(res.data);
        setForm(res.data);
        setLanguageList(res.data.service_language.split(','));
        console.log('res.data: ', res.data);
      }
    });
    */
  }, []);
  if (!form) {
    return null;
  }
  return (
    <Layout>
      <div className={styles.detail}>
        <form onSubmit={handleSubmit}>
          <div className="border-b-gray-300 border-b ">
            <div className="max-w-full p-4 pb-4 sm:p-6 md:max-w-[80%]">
              {/*
              <section>
                <h3 className="font-semibold">{t('服务区域')}</h3>
                <Select
                  fullWidth
                  value={form.service_area}
                  options={[
                    { text: '中国', value: 'china' },
                    { text: '加拿大', value: 'canada' },
                  ]}
                  onChange={(value) => handleInputChange(value, 'service_area')}
                />
              </section>
              */}
              <section>
                <h3 className="font-bold">{t('服务类别')}</h3>
                <Select
                  fullWidth
                  value={form.service_type}
                  options={[]}
                  onChange={() => null}
                />
              </section>
              <section>
                <h3 className="font-bold">{t('服务语言')}</h3>
                <div className="flex flex-wrap gap-4 sm:gap-5">
                  {languageOption.map((item) => (
                    <div key={item.value} className="flex items-center">
                      <CgpChoiceInput
                        id={`${item.value}-checkbox`}
                        // radioGroup={form.service_language}
                        // checked={form.service_language.includes(item.value)}
                        defaultChecked={form.service_language.includes(
                          item.value,
                        )}
                        onChange={handleCheckboxChange}
                        type="checkbox"
                        value={item.value}
                        className="w-4 h-4 text-blue-600 bg-gray-100 rounded border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                      />
                      <label
                        htmlFor={`${item.value}-checkbox`}
                        className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300"
                      >
                        {item.name}
                      </label>
                    </div>
                  ))}
                </div>
              </section>
              <section>
                <h3>{t('个人网站')}</h3>
                <TextInput
                  value={form.persion_domain}
                  onUpdate={(value) =>
                    handleInputChange(value, 'persion_domain')
                  }
                />
              </section>
              <section>
                <h3>{t('联系电话')}</h3>
                <TextInput
                  value={form.contact_number}
                  onUpdate={(value) =>
                    handleInputChange(value, 'contact_number')
                  }
                />
              </section>
              <section>
                <h3>{t('联系地址')}</h3>
                <TextInput
                  value={form.contact_address}
                  onUpdate={(value) =>
                    handleInputChange(value, 'contact_address')
                  }
                />
              </section>
            </div>
          </div>
          <div className="border-b-gray-300 border-b ">
            <div className="max-w-full p-4 sm:p-6 md:max-w-[80%]">
              <section>
                <h3>
                  {t("Licensee's Number")}
                  <span className="text-red-500">*</span>
                </h3>
                <TextInput
                  required
                  value={form.license_number}
                  onUpdate={(value) =>
                    handleInputChange(value, 'license_number')
                  }
                />
              </section>
              <section>
                <h3>
                  {t("Licensee's Name")}
                  <span className="text-red-500">*</span>
                </h3>
                <TextInput
                  required
                  value={form.license_legal_name}
                  onUpdate={(value) =>
                    handleInputChange(value, 'license_legal_name')
                  }
                />
              </section>
            </div>
          </div>
          {/*
          <div className="border-b-gray-300 border-b ">
            <div className="p-6 max-w-[80%]">
              <h2 className="font-semibold mb-4">{t('社交账号')}</h2>
              <section>
                <h3>{t('Facebook')}</h3>
                <TextInput
                  value={form.facebook}
                  onUpdate={(value) => handleInputChange(value, 'facebook')}
                />
              </section>
              <section>
                <h3>{t('Yelp')}</h3>
                <TextInput
                  value={form.yelp}
                  onUpdate={(value) => handleInputChange(value, 'yelp')}
                />
              </section>
              <section>
                <h3>{t('Houzz')}</h3>
                <TextInput
                  value={form.houzz}
                  onUpdate={(value) => handleInputChange(value, 'houzz')}
                />
              </section>
              <section>
                <h3>{t('小红书')}</h3>
                <TextInput
                  value={form.xiaohongshu}
                  onUpdate={(value) => handleInputChange(value, 'xiaohongshu')}
                />
              </section>
            </div>
          </div>
          */}
          <section className={classNames([styles.detailActions, 'p-4 sm:p-6'])}>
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
}) => {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? 'en', ['common'])),
    },
  };
};
