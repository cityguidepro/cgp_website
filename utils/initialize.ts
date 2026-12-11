import { NextPageContext } from 'next';
import Router from 'next/router';
import { getCookies } from 'cookies-next';
import {
  LOGIN_PATH_PROTECTED,
  TOKEN_NAME,
  LOGIN_PAGE_PATHNAME,
} from '@/utils/constant';
import { isBrowser } from '@util';

/**
 * 进入系统初始化函数，用于用户授权相关
 * @param {Object} ctx
 */
const initialize = (ctx: NextPageContext) => {
  const { pathname, res, req, locale } = ctx;
  const token = String(getCookies(ctx)[TOKEN_NAME] || '');
  if (token) return token;

  let nextUrl = isBrowser
    ? `${window.location.pathname}${window.location.search}`
    : req?.url;
  nextUrl = encodeURIComponent(nextUrl || '/');
  const localePrefix =
    !isBrowser && locale && ['en', 'tc', 'cn'].includes(locale)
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
        ? `/${localePrefix}${
            rawRequestedPath.startsWith('/')
              ? rawRequestedPath
              : `/${rawRequestedPath}`
          }`
        : rawRequestedPath;
      loginRedirect = `${localizedLoginPath}?next=${encodeURIComponent(
        requestedPath,
      )}`;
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
