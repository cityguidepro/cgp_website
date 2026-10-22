import Link from 'next/link';

type Props = {
  userId: string | number;
  item: API.TArticle;
};

const Article: React.FC<Props> = ({ userId, item }) => {
  return (
    <Link
      className="flex flex-col gap-4 sm:flex-row sm:gap-6"
      target="_blank"
      href={`/${userId}/article/${item.id}`}
    >
      {item.cover_pic_url && (
        <img
          className="h-44 w-full rounded-lg object-cover sm:h-24 sm:w-32 sm:shrink-0"
          src={item.cover_pic_url}
          alt="cover pic"
        />
      )}
      <div className="min-w-0">
        <h2 className="mb-1 break-words text-lg font-semibold">
          {item.article_title}
        </h2>
        <p className="break-words">{item.article_desc}</p>
      </div>
    </Link>
  );
};

export default Article;
