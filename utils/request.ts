import queryString from 'query-string';
import Router from 'next/router';
import { deleteCookie, setCookie, getCookie } from 'cookies-next';
import { TOKEN_NAME, LOGIN_PAGE_PATHNAME } from '@/utils/constant';
import { isBrowser, gotoLoginPage } from '@/utils/util';

enum HttpProtocol {
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
  GET = 'GET',
}

export const data = {
  token: '',
};

function addAuthTokenToHeader(obj = {}) {
  const { token } = data;
  const cookieToken = getCookie(TOKEN_NAME);
  const headers: API.Obj = {
    // Origin: 'http://test.api.cityguidepro.com',
    ...obj,
  };
  const headerToken = token || cookieToken;
  if (headerToken) {
    headers[TOKEN_NAME] = `bearer ${headerToken}`;
  }
  return headers;
}

export type TResponse<T = any> = {
  code: number;
  msg: string;
  data: T;
};

export async function request<T>(
  method: HttpProtocol,
  path: string,
  params: API.Obj,
  headers: API.Obj,
  body?: API.Obj,
): Promise<TResponse<T>> {
  let url = `${process.env.NEXT_PUBLIC_API_URL}${path}`;
  let options: any = {
    method,
    headers: {
      ...addAuthTokenToHeader(),
      ...headers,
    },
    body,
    mode: 'cors',
    credentials: 'same-origin',
  };

  if (method === HttpProtocol.GET || method === HttpProtocol.DELETE) {
    const qs = queryString.stringify(params);
    if (qs) {
      url = `${url}?${qs}`;
    }
  } else if (method === HttpProtocol.POST || method === HttpProtocol.PUT) {
    let headers = {};
    if (body) {
      headers = {
        ...options.headers,
      };
    } else {
      headers = {
        'content-type': 'application/json',
        ...options.headers,
      };
    }
    options = {
      ...options,
      headers,
      body: body ? body : JSON.stringify(params),
    };
  }
  const resp = await fetch(url, options);
  return await checkResponseStatus(resp);
}

async function checkResponseStatus(response: Response) {
  const { status, headers } = response;
  console.log(991, 'status: ', status);
  /*
  // get token from headers
  const token = headers.get(TOKEN_NAME);
  if (token) {
    setCookie(TOKEN_NAME, token, {
      maxAge: 60 * 60 * 24, // 1天
    });
  }
  */
  if (status === 200 || status === 400 || status === 422 || status === 429) {
    const resp: TResponse = await response.json();
    /*
    if (resp.code === 1004) {
      // 登录过期
      console.error('登录过期');
      deleteCookie(TOKEN_NAME);
      if (isBrowser) {
        gotoLoginPage();
      }
      // TODO: 服务器渲染时，跳转登录
      return 401;
    } else if (resp.code !== 0) {
      if (isBrowser) {
        alert(resp.msg);
      }
    }
    // TODO: 未登录
    */
    return resp;
  }
  if (status === 401) {
    /*
    deleteCookie(TOKEN_NAME);
    if (isBrowser) {
      const { pathname } = window.location;
      if (pathname === LOGIN_PAGE_PATHNAME) {
        return;
      }
      Router.push(LOGIN_PAGE_PATHNAME);
    } else {
      return 401;
    }
    return false;
    */
  }
  if (status === 500) {
    // TODO: 处理错误
    return response.json();
  }
  if (status === 502) {
    // TODO: 处理错误
    return false;
  }
  return false;
}

type TCustomRequest = <T = any>(
  path: string,
  params?: API.Obj,
  headers?: API.Obj,
  body?: API.Obj,
) => Promise<TResponse<T>>;

export const get: TCustomRequest = (path, params = {}, headers = {}) =>
  request(HttpProtocol.GET, path, params, headers);

export const post: TCustomRequest = (path, params = {}, headers = {}, body) =>
  request(HttpProtocol.POST, path, params, headers, body);

export const put: TCustomRequest = (path, params = {}, headers = {}) =>
  request(HttpProtocol.PUT, path, params, headers);

export const del: TCustomRequest = (path, params = {}, headers = {}) =>
  request(HttpProtocol.DELETE, path, params, headers);
