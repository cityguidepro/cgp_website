import queryString from 'query-string';
import { deleteCookie, getCookie } from 'cookies-next';
import { TOKEN_NAME } from '@/utils/constant';

enum HttpProtocol {
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
  GET = 'GET',
}

export function authHeaders(token?: string): API.Obj {
  return token ? { [TOKEN_NAME]: `bearer ${token}` } : {};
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
  signal?: AbortSignal,
): Promise<TResponse<T>> {
  if (!process.env.NEXT_PUBLIC_API_URL) {
    return { code: -1, msg: '尚未配置社区 API', data: {} as T };
  }
  let url = `${process.env.NEXT_PUBLIC_API_URL}${path}`;
  let options: any = {
    method,
    signal,
    headers: {
      ...(typeof window !== 'undefined' ? authHeaders(String(getCookie(TOKEN_NAME) || '')) : {}),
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
    if (typeof window !== 'undefined') deleteCookie(TOKEN_NAME, { path: '/' });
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
  signal?: AbortSignal,
) => Promise<TResponse<T>>;

export const get: TCustomRequest = (path, params = {}, headers = {}, body, signal) =>
  request(HttpProtocol.GET, path, params, headers, body, signal);

export const post: TCustomRequest = (path, params = {}, headers = {}, body, signal) =>
  request(HttpProtocol.POST, path, params, headers, body, signal);

export const put: TCustomRequest = (path, params = {}, headers = {}) =>
  request(HttpProtocol.PUT, path, params, headers);

export const del: TCustomRequest = (path, params = {}, headers = {}) =>
  request(HttpProtocol.DELETE, path, params, headers);
