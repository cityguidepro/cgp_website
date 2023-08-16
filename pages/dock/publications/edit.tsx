import React, { useState } from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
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
          <Button filled>立即发布</Button>
        </div>
        <div className="mt-6">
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
