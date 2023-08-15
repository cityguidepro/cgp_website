import Link from 'next/link';

type Props = {
  userId: string | number;
  item: API.TArticle;
};

const Article: React.FC<Props> = ({ userId, item }) => {
  return (
    <Link
      className="flex gap-6"
      target="_blank"
      href={`/${userId}/article/${item.id}`}
    >
      {item.cover_pic_url && (
        <img
          className="object-cover rounded-lg w-32 h-24"
          src={item.cover_pic_url}
          alt="cover pic"
        />
      )}
      <div>
        <h2 className="text-lg font-semibold mb-1">{item.article_title}</h2>
        <p className="">{item.article_desc}</p>
      </div>
    </Link>
  );
};

export default Article;
