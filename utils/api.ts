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
};
