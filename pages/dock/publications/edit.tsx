import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import Plus from '@phosphor-icons/react/dist/icons/Plus';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { category } from '@api';
import Button from '@/components/Button';
import PageContent from '@/components/PageContent';
import Main from '@/components/Layouts/Main';
import RadioGroup, { RadioItem } from '@/components/RadioGroup';
import { article, img } from '@api';
// import CustomEditor from '@/components/Article/CustomEditor';

const CustomEditor = dynamic(
  () => import('@/components/Article/CustomEditor'),
  {
    ssr: false,
  },
);

type Props = {
  detail: API.ArticleDetailResp | null;
  categoryData: API.GetArticleCategoryResp['category_list'];
};

const Edit: React.FC<Props> = ({ detail, categoryData }) => {
  const router = useRouter();
  const { i18n, t } = useTranslation('common');
  const [categoryList, setCategoryList] = useState<RadioItem[]>([]);
  const [id, setId] = useState<number>();
  const [text, setText] = useState('');
  const [cover, setCover] = useState('');
  const [file, setFile] = useState('');
  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number>();
  const handleEdit = (value: string) => {
    setText(value);
  };
  const handleImageChange = (e: React.FormEvent<HTMLInputElement>) => {
    const formData = new FormData();
    if (e.currentTarget.files) {
      const file = e.currentTarget.files[0];
      formData.append('file', file);
      formData.append('module', 'pic');
      // setCurrentFile(file);
      if (file) {
        img.uploadImg(formData).then((res) => {
          if (res.code === 0) {
            setCover(res.data.ori_pic_id);
            setFile(res.data.ori_url);
          } else {
            alert(res.msg);
          }
        });
      }
    }
  };
  const handleTitleChange = (e: React.FormEvent<HTMLInputElement>) => {
    setTitle(e.currentTarget.value);
  };
  const getCategoryList = () => {
    const list: RadioItem[] = categoryData.map((item) => {
      return { id: item.category_id, title: item.cate_name };
    });
    setCategoryList(list);
  };
  const handleSubmit = async () => {
    console.log('handleSubmit');
    if (!selectedCategory) {
      alert('请选择标签');
      return;
    }
    const params: API.AddArticleReq = {
      article_type: 1,
      cover_pic_id: cover,
      article_title: title,
      article_content: text,
      cate_id: selectedCategory,
    };
    if (id) {
      const data = await article.editArticle({ ...params, article_id: id });
      if (data.code === 0) {
        alert('编辑成功');
        router.push('/dock/publications');
      }
      return;
    }
    const data = await article.addArticle(params);
    if (data.code === 0) {
      alert('发布成功');
      router.push('/dock/publications');
    }
  };
  const handleCategoryChange = (id: number) => {
    setSelectedCategory(id);
  };
  const handleSave = () => {};
  useEffect(() => {
    getCategoryList();
  }, [categoryData]);
  useEffect(() => {
    if (!detail) {
      return;
    }
    console.log('detail: ', detail);
    const {
      article_info: {
        id,
        article_content,
        article_title,
        cover_pic_url,
        cate_id,
      },
    } = detail;
    setId(id);
    setTitle(article_title);
    setText(article_content);
    setFile(cover_pic_url);
    setSelectedCategory(cate_id);
  }, [detail]);
  return (
    <Main>
      <PageContent>
        <div className="mt-6 flex justify-end">
          <Button filled onClick={handleSubmit}>
            {t('立即发布')}
          </Button>
        </div>
        <div className="mt-6 p-6 bg-white rounded-md">
          <label className="w-60 block" htmlFor="dropzone-file">
            <div className="bg-gray-100 rounded-md h-44 w-60 mb-6 flex items-center justify-center flex-col overflow-hidden cursor-pointer text-gray-600">
              {file ? (
                <img src={file} className="h-full w-full" />
              ) : (
                <>
                  <Plus size={24} className="mb-4" />
                  <p className="mb-1">{t('请上传文章头图')}</p>
                  <p>{t('建议尺寸')} 960*720</p>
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
            placeholder={t('请输入标题')}
            value={title}
            className="flex mb-6 border-none !text-2xl focus:ring-0 focus:ring-offset-0 w-full rounded-md"
            onChange={handleTitleChange}
          />
          <CustomEditor
            value={text}
            language={i18n.language}
            onUpdate={handleEdit}
          />
          <RadioGroup
            label={t('选择标签')}
            list={categoryList}
            value={selectedCategory}
            onChange={handleCategoryChange}
          />
        </div>
      </PageContent>
    </Main>
  );
};

// This gets called on every request
export const getServerSideProps: GetServerSideProps = async ({
  locale,
  query,
}) => {
  const categoryList = await category.getArticleCateories();
  const props = {
    ...(await serverSideTranslations(locale ?? 'en', ['common'])),
    categoryData: categoryList.data.category_list,
  };
  if (query?.id) {
    const detail = await article.articleDetail({
      article_id: Number(query.id),
    });
    return {
      props: {
        ...props,
        detail: detail.data,
      },
    };
  }
  return {
    props,
  };
};

export default Edit;
