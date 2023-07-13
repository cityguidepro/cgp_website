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
}
