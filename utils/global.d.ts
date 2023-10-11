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
    email: string;
    mobile: string;
    password: string;
    country_code: TCountryCode;
    sms_code: string;
  };

  type RegisterResp = {};

  type UserInfo = {
    id: number;
    nickname: string;
    password: string;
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

  type GetProInfoResp = ProInfo;
  type SetProInfoReq = ProInfo;

  type TArticle = {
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
  };
  type ArticleInfo = {
    article_id: number;
  };
  type AddArticleResp = {};
  type DelArticleReq = ArticleInfo;
  type DelArticleResp = {};
  type ArticleDetailReq = ArticleInfo;
  type ArticleDetailResp = {
    article_info: {
      id: number;
      user_id: number;
      article_type: number;
      cover_pic_id: string;
      article_title: string;
      article_desc: string;
      article_content: string;
      cate_id: number;
      post_status: number;
      create_time: number;
      update_time: number;
      published_time: number;
      delete_time: number;
      cover_pic_url: string;
    };
  };
  type editArticleReq = AddArticleReq & ArticleInfo;
  type editArticleResp = {};
}

declare namespace STORE {
  type UserInfo = null | API.UserInfo;
  type ProInfo = null | API.ProInfo;
}
