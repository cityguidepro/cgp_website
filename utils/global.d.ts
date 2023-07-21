/**
 * Req: 请求字段
 * Resp: 返回字段
 */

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
}

declare namespace STORE {
  type UserInfo = null | API.UserInfo;
}
