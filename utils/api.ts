import { data, get, post } from '@/utils/request';
import type { TResponse } from '@/utils/request';

export const accounts = {
  /**
   * sendCode - 发送验证码
   */
  sendCode(data: API.SendCodeReq) {
    const path = '/sms/sendSms';
    return post(path, data);
  },
  /**
   * smsLogin - 验证码登录
   */
  smsLogin(data: API.SmsLoginReq) {
    const path = '/user/smsLogin';
    return post<API.SmsLoginResp>(path, data);
  },
};

export const user = {
  /**
   * getUserInfo - 用户详情
   */
  getUserInfo() {
    const path = '/user/getUserInfo';
    return post(path, data);
  },
};
