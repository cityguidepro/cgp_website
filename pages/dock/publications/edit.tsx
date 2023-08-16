import React, { useState } from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import Plus from '@phosphor-icons/react/dist/icons/Plus';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Button from '@/components/Button';
import PageContent from '@/components/PageContent';
import Main from '@/components/Layouts/Main';
import CustomEditor from '@/components/Article/CustomEditor';

const Edit: React.FC = () => {
  const { i18n } = useTranslation('home');
  const [text, setText] = useState('');
  const handleEdit = (value: string) => {
    console.log('value', value);
    setText(value);
  };
  return (
    <Main>
      <PageContent>
        <div className="mt-6 flex justify-end">
          <Button className="mr-4">存为草稿</Button>
          <Button filled>立即发布</Button>
        </div>
        <div className="mt-6 p-6 bg-white rounded-md">
          <div className="bg-gray-100 rounded-md h-44 w-60 mb-6 flex items-center justify-center flex-col cursor-pointer">
            <Plus size={24} className="mb-4" />
            <p className="mb-1">请上传文章头图</p>
            <p>建议尺寸 960*720</p>
          </div>
          <input
            type="text"
            placeholder="请输入标题"
            className="flex mb-6 border-none !text-2xl focus:ring-0 focus:ring-offset-0 w-full rounded-md"
          />
          <CustomEditor
            value=""
            language={i18n.language}
            onUpdate={handleEdit}
          />
        </div>
      </PageContent>
    </Main>
  );
};

// This gets called on every request
export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? 'en', ['common'])),
  },
});

export default Edit;
