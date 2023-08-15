import React from 'react';
import classNames from 'classnames';
import ThumbsUp from '@phosphor-icons/react/dist/icons/ThumbsUp';
import Chat from '@phosphor-icons/react/dist/icons/Chat';
import BookmarkSimple from '@phosphor-icons/react/dist/icons/BookmarkSimple';

type Props = {
  item: API.TArticle;
  canEdit?: boolean;
  onDelete?: (id: number) => void;
  onEdit?: (id: number) => void;
};

const Tool: React.FC<Props> = ({ item, canEdit, onDelete, onEdit }) => {
  const handleDeleteArticle = async (id: number) => {
    let yes = window.confirm('确认删除?');
    alert('功能开发中');
    onDelete?.(id);
    /*
    if (yes) {
      let { result, error } = await API.delArticle({
        data: {
          article_id: id,
        },
      });
      if (result) {
        fetchData();
        Message.success(T`删除成功`);
      }
    }
    */
  };
  const handleEditArticle = (id: number) => {
    onEdit?.(id);
  };
  return (
    <div className="flex gap-2 font-bold mt-4 items-center">
      <button className="flex items-center gap-1 text-blue-600 bg-blue-100 py-1 px-3 rounded leading-none">
        <ThumbsUp weight="bold" />
        点赞
      </button>
      <button
        // reset
        className="flex items-center gap-1 text-gray-600 py-1 px-3 leading-none"
      >
        <Chat weight="bold" />
        评论
      </button>
      <button
        // reset
        className="flex items-center gap-1 text-gray-600 py-1 px-3 leading-none"
      >
        <BookmarkSimple weight="bold" />
        收藏
      </button>
      <button
        onClick={() => handleDeleteArticle(item.id)}
        type="button"
        className={classNames([
          'group-hover:block text-red-700 hover:text-white border border-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-sm px-3 text-center dark:border-red-500 dark:text-red-500 dark:hover:text-white dark:hover:bg-red-600 dark:focus:ring-red-900',
          canEdit ? 'block' : 'hidden',
        ])}
      >
        删除
      </button>
      <button
        onClick={() => handleEditArticle(item.id)}
        type="button"
        className={classNames([
          'group-hover:block hidden text-red-700 hover:text-white border border-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-sm px-3 text-center dark:border-red-500 dark:text-red-500 dark:hover:text-white dark:hover:bg-red-600 dark:focus:ring-red-900',
          canEdit ? 'block' : 'hidden',
        ])}
      >
        编辑
      </button>
    </div>
  );
};

export default Tool;
