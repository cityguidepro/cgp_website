import React, { useState, useEffect } from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import Plus from '@phosphor-icons/react/dist/icons/Plus';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { category } from '@api';
import Button from '@/components/Button';
import PageContent from '@/components/PageContent';
import Main from '@/components/Layouts/Main';
import CustomEditor from '@/components/Article/CustomEditor';

const Edit: React.FC = () => {
  const { i18n } = useTranslation('home');
  const [categoryList, setCategoryList] =
    useState<API.GetArticleCategoryResp>();
  const [text, setText] = useState('');
  const [file, setFile] = useState('');
  const [title, setTitle] = useState('');
  const handleEdit = (value: string) => {
    setText(value);
  };
  const handleImageChange = (e: React.FormEvent<HTMLInputElement>) => {
    if (e.currentTarget?.files?.[0]) {
      setFile(URL.createObjectURL(e.currentTarget.files[0]));
    }
  };
  const handleTitleChange = (e: React.FormEvent<HTMLInputElement>) => {
    setTitle(e.currentTarget.value);
  };
  const getCategoryList = () => {
    category.getArticleCateories().then((res) => {
      if (res.code === 0) {
        setCategoryList(res.data);
      }
      console.log('res: ', res);
    });
  };
  const handleSubmit = () => {};
  const handleSave = () => {};
  useEffect(() => {
    getCategoryList();
  }, []);
  return (
    <Main>
      <PageContent>
        <div className="mt-6 flex justify-end">
          <Button className="mr-4" onClick={handleSave}>
            存为草稿
          </Button>
          <Button filled onClick={handleSubmit}>
            立即发布
          </Button>
        </div>
        <div className="mt-6 p-6 bg-white rounded-md">
          <label htmlFor="dropzone-file">
            <div className="bg-gray-100 rounded-md h-44 w-60 mb-6 flex items-center justify-center flex-col overflow-hidden cursor-pointer text-gray-600">
              {file ? (
                <img src={file} className="h-full w-full" />
              ) : (
                <>
                  <Plus size={24} className="mb-4" />
                  <p className="mb-1">请上传文章头图</p>
                  <p>建议尺寸 960*720</p>
                </>
              )}
            </div>
            <input
              id="dropzone-file"
              type="file"
              className="hidden"
              onChange={handleImageChange}
            />
          </label>
          <input
            type="text"
            placeholder="请输入标题"
            value={title}
            className="flex mb-6 border-none !text-2xl focus:ring-0 focus:ring-offset-0 w-full rounded-md"
            onChange={handleTitleChange}
          />
          <CustomEditor
            value=""
            language={i18n.language}
            onUpdate={handleEdit}
          />
          <div className="flex">
            {categoryList?.category_list.map((item) => (
              <p className="mr-2" key={item.category_id}>
                {item.cate_name}
              </p>
            ))}
          </div>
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
