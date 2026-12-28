import { cleanTopics } from './rednote';
import { DemoPost } from '@/utils/demo-posts';

const plainText = (value = '') =>
  value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();

export const articleToDemoPost = (article: API.TArticle): DemoPost => {
  return localizedArticleToDemoPost(article);
};

export const localizedArticleToDemoPost = (article: API.TArticle, locale?: string): DemoPost => {
  const chinese = /^(cn|tc|zh)(-|$)/i.test(locale || "") && !!article.rss_source_url;
  const originalTime = Number(article.rss_original_time) || undefined;
  const contentText = (chinese && article.rss_body_zh) || plainText(article.article_content);
  const isVideo = article.cover_mime?.startsWith('video/') ?? false;
  const propertyImages = article.property_details?.images;
  const importedImages = Array.isArray(propertyImages)
    ? propertyImages.filter((item): item is string => typeof item === 'string')
    : [];
  const primaryImage = article.cover_pic_url || importedImages[0] || '';

  return {
    id: String(article.id),
    type: primaryImage
      ? importedImages.length > 1
        ? 'gallery'
        : isVideo
        ? 'video'
        : 'image'
      : 'text',
    image: primaryImage || undefined,
    mediaType: primaryImage ? (isVideo ? 'video' : 'image') : undefined,
    publicationKind: article.content_kind || 'post',
    primaryCategory: article.primary_category || undefined,
    secondaryCategory: article.secondary_category || undefined,
    media: (article.media || [])
      .map((item) => ({
        url: item.url,
        type: (item.mime_type.startsWith('video/') ? 'video' : 'image') as
          | 'video'
          | 'image',
      }))
      .concat(importedImages.map((url) => ({ url, type: 'image' as const }))),
    createTime: originalTime || article.published_time || article.create_time,
    authorDomain: article.author_domain || 'user',
    official: article.author_type === 'official',
    region: article.region,
    topicId: article.cate_id,
    newsSection: article.news_section,
    rssSource: article.rss_source_name && article.rss_source_url && /^https?:\/\//i.test(article.rss_source_url)
      ? { name: article.rss_source_name, url: article.rss_source_url, publishedAt: originalTime,
          translatedSummary: chinese && !article.rss_body_zh ? article.rss_summary_zh || undefined : undefined }
      : undefined,
    authorId: article.user_id,
    authorName: article.author_name || 'CityGuidePro User',
    authorAvatar: article.author_avatar_url || '/placeholder.svg',
    title: (chinese && article.rss_title_zh) || article.article_title || '未命名帖子',
    description: cleanTopics((chinese && article.rss_summary_zh) || article.article_desc || contentText.slice(0, 180)),
    tag: article.tag || article.cate_name || '社区',
    content: contentText.split(/\r?\n+/).filter(Boolean),
    contact: { phone: article.contact_phone, email: article.contact_email, wechat: article.contact_wechat },
    price: article.price == null ? undefined : Number(article.price),
    propertyDetails: article.property_details || {},
  };
};
