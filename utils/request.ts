import queryString from 'query-string';
import { deleteCookie, getCookie } from 'cookies-next';
import { TOKEN_NAME } from '@/utils/constant';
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
  try {
    const resp = await fetch(url, options);
    return await checkResponseStatus(resp);
  } catch {
    return {
      code: -1,
      msg: '网络连接失败，请稍后重试',
      data: {} as T,
    };
  }
}

async function checkResponseStatus<T>(response: Response): Promise<TResponse<T>> {
  if (response.status === 204) {
    return { code: 0, msg: '', data: {} as T };
  }

  let payload: Partial<TResponse<T>> = {};
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }

  const unauthorized = response.status === 401 || payload.code === 101;
  if (unauthorized) {
    deleteCookie(TOKEN_NAME, { path: '/' });
    if (isBrowser) gotoLoginPage();
    return {
      code: 101,
      msg: payload.msg || '登录已过期，请重新登录',
      data: (payload.data || {}) as T,
    };
  }

  if (!response.ok) {
    return {
      code: payload.code || response.status || -1,
      msg: payload.msg || '请求失败，请稍后重试',
      data: (payload.data || {}) as T,
    };
  }

  return {
    code: payload.code ?? 0,
    msg: payload.msg || '',
    data: (payload.data || {}) as T,
  };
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
