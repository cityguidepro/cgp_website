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
  getUserInfo(headers?: API.Obj) {
    const path = '/user/getUserInfo';
    return post<API.UserInfo>(path, {}, headers);
  },
  getPublicProfile(domain: string) {
    return get<API.PublicProfileResp>('/user/publicProfile', { domain });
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
  updateMobile(data: API.UpdateMobileReq) {
    return post('/user/updateMobile', data);
  },
  updateEmail(data: API.UpdateEmailReq) {
    return post('/user/updateEmail', data);
  },
  /**
   * getProInfo - 获取 pro 资料
   */
  getProInfo(headers?: API.Obj) {
    const path = '/user/getProInfo';
    return post<API.GetProInfoResp>(path, {}, headers);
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
  /** Explore 公开帖子列表 */
  getArticleList(params: { before_id?: number; view?: 'home-cards'; news_section?: 'local' | 'commerce'; exclude_rss?: 1; exclude_xhs?: 1; following?: 1; favorites?: 1; limit?: number; content_kind?: string; author_domain?: string; keyword?: string; cate_id?: number } = {}, signal?: AbortSignal) {
    const path = '/article/getArticleList';
    return get<API.GetArticleListResp>(path, params, {}, undefined, signal);
  },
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
  getUserArticleDetail(data: API.GetUserArticleDetailReq, headers?: API.Obj) {
    const path = '/article/articleDetail';
    return post<API.GetUserArticleDetailResp>(path, data, headers);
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
  articleDetail(data: API.ArticleDetailReq, signal?: AbortSignal) {
    const path = '/article/articleDetail';
    return post<API.ArticleDetailResp>(path, data, {}, undefined, signal);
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

export const interaction = {
  toggleLike(article_id: number) {
    return post<API.ToggleLikeResp>('/interaction/like/toggle', { article_id });
  },
  toggleFavorite(article_id: number) {
    return post<API.ToggleFavoriteResp>('/interaction/favorite/toggle', { article_id });
  },
  addComment(data: API.AddCommentReq) {
    return post<{ comment_id: number }>('/interaction/comment/add', data);
  },
  deleteComment(comment_id: number) {
    return post('/interaction/comment/delete', { comment_id });
  },
  getComments(article_id: number, limit = 30) {
    return get<API.CommentListResp>('/interaction/comments', {
      article_id,
      limit,
    });
  },
  toggleFollow(user_id: number) {
    return post<API.ToggleFollowResp>('/interaction/follow/toggle', { user_id });
  },
  getStatus(article_id?: number, author_id?: number) {
    return get<API.InteractionStatus>('/interaction/status', {
      article_id,
      author_id,
    });
  },
  getArticleSummary(article_id: number) {
    return get<API.ArticleInteractionSummary>(
      '/interaction/article-summary',
      { article_id },
    );
  },
  getFollowSummary(user_id: number) {
    return get<API.FollowSummary>('/interaction/follow-summary', { user_id });
  },
};

export const moderation = {
  report(data: API.ReportReq) { return post<{report_id:number}>('/moderation/report', data); },
  toggleBlock(user_id:number) { return post<{blocked:boolean}>('/moderation/block/toggle',{user_id}); },
  blocked() { return get<{users:API.UserInfo[]}>('/moderation/blocked',{}); },
};
export const notifications = {
  list(category = 'all') { return get<API.NotificationListResp>('/notifications', { category }); },
  unread() { return get<{unread_count:number}>('/notifications/unread', {}); },
  read(id:number) { return post('/notifications/read', { id }); },
  readAll() { return post('/notifications/read-all', {}); },
  delete(id:number) { return post('/notifications/delete', { id }); },
  clear() { return post('/notifications/clear', {}); },
};
