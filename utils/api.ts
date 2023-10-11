import { get, post } from '@/utils/request';
import type { TResponse } from '@/utils/request';

export const user = {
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
  /**
   * getUserInfo - 用户详情
   */
  getUserInfo() {
    const path = '/user/getUserInfo';
    return post<API.UserInfo>(path);
  },
  /**
   * login - 密码登录
   */
  login(data: API.LoginReq) {
    const path = '/user/login';
    return post<API.LoginResp>(path, data);
  },
  /**
   * register - 注册
   */
  register(data: API.RegisterReq) {
    const path = '/user/register';
    return post<API.RegisterResp>(path, data);
  },
  /**
   * setUserInfo - 更新用户资料
   */
  setUserInfo(data: API.SetUserInfoReq) {
    const path = '/user/setUserInfo';
    return post(path, data);
  },
  /**
   * updateAvatar - 更新用户头像
   */
  updateAvatar(data: API.UpdateAvatarReq) {
    const path = '/user/updateAvatar';
    return post(path, data);
  },
  /**
   * updatePasswd - 更新密码
   */
  updatePasswd(data: API.UpdatePasswdReq) {
    const path = '/user/updatePasswd';
    return post(path, data);
  },
  /**
   * getProInfo - 获取 pro 资料
   */
  getProInfo() {
    const path = '/user/getProInfo';
    return post<API.GetProInfoResp>(path);
  },
  /**
   * setProInfo - 更新 pro 资料
   */
  setProInfo(data: API.SetProInfoReq) {
    const path = '/user/setProInfo';
    return post(path, data);
  },
};

export const img = {
  /**
   * uploadImg - 上传图片
   */
  uploadImg(body: API.UploadImgReq) {
    const path = '/img/uploadImg';
    return post<API.UploadImgResp>(path, {}, {}, body);
  },
};

export const article = {
  /**
   * getUserArticleList - 获取动态
   */
  getUserArticleList() {
    const path = '/article/getUserArticleList';
    return post<API.GetUserArticleResp>(path);
  },
  /**
   * getUserArticleDetail - 获取详情
   */
  getUserArticleDetail(data: API.GetUserArticleDetailReq) {
    const path = '/article/articleDetail';
    return post<API.GetUserArticleDetailResp>(path, data);
  },
  /**
   * addArticle - 发布文章
   */
  addArticle(data: API.AddArticleReq) {
    const path = '/article/addArticle';
    return post<API.AddArticleResp>(path, data);
  },
  /**
   * editArticle - 编辑文章
   */
  editArticle(data: API.editArticleReq) {
    const path = '/article/editArticle';
    return post<API.editArticleResp>(path, data);
  },
  /**
   * delArticle - 删除文章
   */
  delArticle(data: API.DelArticleReq) {
    const path = '/article/delArticle';
    return post<API.DelArticleResp>(path, data);
  },
  /**
   * articleDetail - 文章详情
   */
  articleDetail(data: API.ArticleDetailReq) {
    const path = '/article/articleDetail';
    return post<API.ArticleDetailResp>(path, data);
  },
};
export const category = {
  /**
   * getArticleCateories - 获取分类
   */
  getArticleCateories() {
    const path = '/category/getArticleCateories';
    return post<API.GetArticleCategoryResp>(path);
  },
};
