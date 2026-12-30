/**
 * Req: 请求字段
 * Resp: 返回字段
 */

type Modify<T, R> = Omit<T, keyof R> & R;

declare namespace API {
  type Obj = { [key: string]: any };
  /** 分页结构 */
  type PageObj = {
    list: unknown;
    page: number;
    pageSize: number;
    count: number;
    total: number;
  };

  type TCountryCode = '+1' | '+86';

  type SendCodeReq = {
    category: string;
    mobile: string;
    country_code: TCountryCode;
  };

  type SmsLoginReq = {
    mobile: string;
    sms_code: string;
  };

  type SmsLoginResp = {
    api_token: string;
    expires_in: number;
    token_type?: string;
  };

  type LoginReq = {
    nickname: string;
    password: string;
  };

  type LoginResp = SmsLoginResp;

  type RegisterReq = {
    nickname: string;
    password: string;
    email?: string;
    mobile?: string;
    country_code?: TCountryCode;
    sms_code?: string;
  };

  type RegisterResp = {};

  type UserInfo = {
    id: number;
    nickname: string;
    password?: never;
    country_code: string;
    mobile: string;
    email: string;
    gender: number;
    domain: string;
    avatar: string;
    introduction: string;
    location: string;
    user_status: number;
    is_pro: number;
    language: string;
    create_time: number;
    update_time: number;
  };

  type PublicUserInfo = {account_type?: 'official'|'personal'|'guest';cover?:string} & Pick<UserInfo, 'id'|'nickname'|'domain'|'avatar'|'introduction'|'location'|'language'|'is_pro'|'create_time'>;
  type PublicProfileResp = { user: PublicUserInfo; pro: Partial<ProInfo> };

  type ProInfo = {
    service_type: string;
    service_area: string;
    service_language: string;
    contact_address: string;
    contact_number: string;
    persion_domain: string;
    license_number: string;
    license_legal_name: string;
    facebook: string;
    yelp: string;
    houzz: string;
    xiaohongshu: string;
  };

  type SetUserInfoReq = {
    nickname: string;
    location: string;
    domain: string;
    introduction: string;
    language: string;
  };

  type UploadImgReq = FormData;

  type UploadImgResp = {
    ori_pic_id: string;
    ori_url: string;
  };

  type UpdateAvatarReq = {
    pic_id: string;
  };

  type UpdatePasswdReq = {
    password: string;
  };
  type UpdateMobileReq = { mobile: string; country_code?: string };
  type UpdateEmailReq = { email: string };

  type GetProInfoResp = ProInfo;
  type SetProInfoReq = ProInfo;

  type TArticle = {
    rss_source_name?: string | null;
    rss_source_url?: string | null;
    rss_title_zh?: string | null;
    rss_summary_zh?: string | null;
    rss_body_zh?: string | null;
    rss_original_time?: number | null;
    news_section?: 'local' | 'commerce';
    article_desc: string;
    article_title: string;
    article_type: number;
    article_content: string;
    cate_id: number;
    cover_pic_id: string;
    cover_pic_url: string;
    create_time: number;
    id: number;
    published_time: number;
    user_id: number;
    content_kind?: 'post' | 'demand' | 'pal' | 'market' | 'property' | 'industry';
    tag?: string;
    cate_name?: string;
    cover_mime?: string;
    author_type?:'personal'|'official'|'guest';
    region?:string;
    author_name?: string;
    author_domain?: string;
    author_avatar?: string;
    author_avatar_url?: string;
    primary_category?: string;
    secondary_category?: string;
    price?: string;
    item_condition?: string;
    address?: string;
    contact_name?: string;
    contact_phone?: string;
    contact_email?: string;
    contact_wechat?: string;
    contact_languages?: string[];
    property_details?: Record<string, string | string[]>;
    media?: { id: string; url: string; mime_type: string }[];
  };
  type GetArticleListResp = {
    favorites?: boolean;
    article_list: TArticle[];
  };
  type GetUserArticleResp = {
    article_list: TArticle[];
  };
  type GetUserArticleDetailResp = {
    article_info: TArticle;
  };
  type GetUserArticleDetailReq = {
    article_id: number;
  };

  type TCategory = {
    category_id: number;
    cate_name: string;
    topic_name_en?: string | null;
    topic_key?: string | null;
  };
  type GetArticleCategoryResp = {
    category_list: (TCategory & {
      sub_cate_list?: TCategory;
    })[];
  };
  type AddArticleReq = {
    article_type: 1 | 2;
    cover_pic_id?: string;
    article_title: string;
    article_content: string;
    cate_id: number;
    is_publish?: number;
    content_kind?: 'post' | 'demand' | 'pal' | 'market' | 'property';
    tag?: string;
    primary_category?: string;
    secondary_category?: string;
    media_ids?: string[];
    price?: number;
    item_condition?: string;
    address?: string;
    contact_name?: string;
    contact_phone?: string;
    contact_email?: string;
    contact_wechat?: string;
    contact_languages?: string[];
    property_details?: Record<string, string | string[]>;
  };
  type ArticleInfo = {
    article_id: number;
  };
  type AddArticleResp = { article_id: number };
  type DelArticleReq = ArticleInfo;
  type DelArticleResp = {};
  type ArticleDetailReq = ArticleInfo;
  type ArticleDetailResp = { article_info: TArticle };
  type editArticleReq = AddArticleReq & ArticleInfo;
  type editArticleResp = {};

  type ToggleLikeResp = { liked: boolean; count: number };
  type ToggleFavoriteResp = { favorited: boolean; count: number };
  type ToggleFollowResp = { following: boolean; follower_count: number };
  type AddCommentReq = {
    article_id: number;
    content: string;
    parent_id?: number;
  };
  type CommentItem = {
    is_owner?: boolean;
    id: number;
    article_id: number;
    user_id: number;
    parent_id?: number;
    content: string;
    create_time: number;
    author_name: string;
    author_domain: string;
    author_avatar_url: string;
  };
  type CommentListResp = { comment_list: CommentItem[] };
  type InteractionStatus = {
    liked: boolean;
    favorited: boolean;
    following: boolean;
  };
  type ArticleInteractionSummary = {
    like_count: number;
    favorite_count: number;
    comment_count: number;
  };
  type FollowSummary = {
    follower_count: number;
    following_count: number;
  };
  type ReportReq = { target_type: 'article'|'comment'|'user'; target_id:number; reason:string; details?:string };
  type NotificationItem = { id:number; actor_id?:number; actor_name?:string; actor_domain?:string; actor_avatar_url?:string; type:string; target_type?:string; target_id?:number; title:string; content:string; link:string; is_read:number; create_time:number };
  type NotificationListResp = { notifications: NotificationItem[]; unread_count:number };
}

declare namespace STORE {
  type UserInfo = null | API.UserInfo;
  type ProInfo = null | API.ProInfo;
}
