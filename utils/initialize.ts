import { NextPageContext } from 'next';
import Router from 'next/router';
import { getCookies, deleteCookie } from 'cookies-next';
import {
  LOGIN_PATH_PROTECTED,
  TOKEN_NAME,
  LOGIN_PAGE_PATHNAME,
} from '@/utils/constant';
import { isBrowser, isServer, saveLoginToken } from '@util';
import { data } from '@/utils/request';

/**
 * 进入系统初始化函数，用于用户授权相关
 * @param {Object} ctx
 */
const initialize = (ctx: NextPageContext) => {
  const { pathname, res, req, locale } = ctx;
  const allCookies = getCookies(ctx);
  let token = '';
  if (allCookies[TOKEN_NAME]) {
    token = decodeURIComponent(allCookies[TOKEN_NAME]);
  }
  if (token) {
    data.token = token;
    const maxAge = 60 * 60 * 24; // 1天
    saveLoginToken({ api_token: token, expires_in: maxAge });
  } else {
    if (isServer) {
      // 清除 server cookie
      deleteCookie(TOKEN_NAME, { path: '/', req, res });
      res?.setHeader('Set-Cookie', `${TOKEN_NAME}=1; Max-Age=0`);
    }
  }

  let nextUrl = isBrowser
    ? `${window.location.pathname}${window.location.search}`
    : req?.url;
  nextUrl = encodeURIComponent(nextUrl || '/');
  const localePrefix = !isBrowser && locale && ['en', 'tc', 'cn'].includes(locale)
    ? locale
    : undefined;
  const localizedLoginPath = localePrefix
    ? `/${localePrefix}${LOGIN_PAGE_PATHNAME}`
    : LOGIN_PAGE_PATHNAME;
  let loginRedirect = `${localizedLoginPath}?next=${nextUrl}`;
  if (!token && LOGIN_PATH_PROTECTED.includes(pathname)) {
    // 未登录时，访问受限路由，进行重定向
    if (isBrowser) {
      Router.push(loginRedirect);
    } else {
      const rawRequestedPath = req?.url || pathname;
      const requestedPath = localePrefix
        ? `/${localePrefix}${rawRequestedPath.startsWith('/') ? rawRequestedPath : `/${rawRequestedPath}`}`
        : rawRequestedPath;
      loginRedirect = `${localizedLoginPath}?next=${encodeURIComponent(requestedPath)}`;
      /*
      return {
        redirect: {
          destination: loginRedirect,
          permanent: false,
        },
      };
      */
      res?.writeHead(302, {
        Location: loginRedirect,
      });
      res?.end();
    }
    return;
  }
};

export default initialize;
