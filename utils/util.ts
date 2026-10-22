import { useState, useEffect } from 'react';
import Router from 'next/router';
import { TOKEN_NAME, LOGIN_PAGE_PATHNAME } from '@/utils/constant';
import { hasCookie, setCookie, deleteCookie } from 'cookies-next';

export const isDev = process.env.NODE_ENV !== 'production';

export const isServer = typeof window === 'undefined';

export const isBrowser = typeof window !== 'undefined';

export const saveLoginToken = (data: API.SmsLoginResp) => {
  setCookie(TOKEN_NAME, data.api_token, {
    maxAge: data.expires_in,
    path: '/',
    sameSite: 'lax',
  });
};

export const handleLogout = () => {
  deleteCookie(TOKEN_NAME, { path: '/' });
};

export const useCountDown = (second: number) => {
  const [seconds, setSeconds] = useState(second);
  useEffect(() => {
    setTimeout(() => {
      if (seconds > 0) {
        setSeconds(seconds - 1);
      }
    }, 1000);
  }, [seconds]);

  return [seconds, setSeconds] as const;
};

export const isLogin = () => {
  const hasToken = hasCookie(TOKEN_NAME);
  return hasToken;
};

export const gotoLoginPage = () => {
  if (isServer) {
    return;
  }
  const { pathname, search } = window.location;
  if (pathname.includes(LOGIN_PAGE_PATHNAME)) {
    return;
  }
  let nextUrl = `${pathname}${search}`;
  nextUrl = encodeURIComponent(nextUrl || '/');
  const loginRedirect = `${LOGIN_PAGE_PATHNAME}?next=${nextUrl}`;
  Router.push(loginRedirect);
};

export const safeInternalRedirect = (value?: string, fallback = '/explore') => {
  if (!value) return fallback;
  try {
    const decoded = decodeURIComponent(value);
    if (!decoded.startsWith('/') || decoded.startsWith('//')) return fallback;
    return decoded;
  } catch {
    return fallback;
  }
};

export function toJson(data: unknown) {
  if (data !== undefined) {
    let intCount = 0,
      repCount = 0;
    const json = JSON.stringify(data, (_, v) => {
      if (typeof v === 'bigint') {
        intCount++;
        return `${v}#bigint`;
      }
      return v;
    });
    const res = json.replace(/"(-?\d+)#bigint"/g, (_, a) => {
      repCount++;
      return a;
    });
    if (repCount > intCount) {
      // You have a string somewhere that looks like "123#bigint";
      throw new Error(`BigInt serialization conflict with a string value.`);
    }
    return res;
  }
  return '';
}

export async function asyncForEach<T>(
  array: Array<T>,
  callback: (item: T, index: number) => void,
) {
  for (let index = 0; index < array.length; index++) {
    await callback(array[index], index);
  }
}

/**
 * via: https://github.com/dominicarrojado/react-typescript-pagination/blob/main/src/lib/pagination.ts
 */
export function getPaginationItems(
  currentPage: number,
  lastPage: number,
  maxLength: number,
) {
  const res: Array<number> = [];

  // handle lastPage less than maxLength
  if (lastPage <= maxLength) {
    for (let i = 1; i <= lastPage; i++) {
      res.push(i);
    }
  }

  // handle ellipsis logics
  else {
    const firstPage = 1;
    const confirmedPagesCount = 3;
    const deductedMaxLength = maxLength - confirmedPagesCount;
    const sideLength = deductedMaxLength / 2;

    // handle ellipsis in the middle
    if (
      currentPage - firstPage < sideLength ||
      lastPage - currentPage < sideLength
    ) {
      for (let j = 1; j <= sideLength + firstPage; j++) {
        res.push(j);
      }

      res.push(NaN);

      for (let k = lastPage - sideLength; k <= lastPage; k++) {
        res.push(k);
      }
    }

    // handle two ellipsis
    else if (
      currentPage - firstPage >= deductedMaxLength &&
      lastPage - currentPage >= deductedMaxLength
    ) {
      const deductedSideLength = sideLength - 1;

      res.push(1);
      res.push(NaN);

      for (
        let l = currentPage - deductedSideLength;
        l <= currentPage + deductedSideLength;
        l++
      ) {
        res.push(l);
      }

      res.push(NaN);
      res.push(lastPage);
    }

    // handle ellipsis not in the middle
    else {
      const isNearFirstPage = currentPage - firstPage < lastPage - currentPage;
      let remainingLength = maxLength;

      if (isNearFirstPage) {
        for (let m = 1; m <= currentPage + 1; m++) {
          res.push(m);
          remainingLength -= 1;
        }

        res.push(NaN);
        remainingLength -= 1;

        for (let n = lastPage - (remainingLength - 1); n <= lastPage; n++) {
          res.push(n);
        }
      } else {
        for (let o = lastPage; o >= currentPage - 1; o--) {
          res.unshift(o);
          remainingLength -= 1;
        }

        res.unshift(NaN);
        remainingLength -= 1;

        for (let p = remainingLength; p >= 1; p--) {
          res.unshift(p);
        }
      }
    }
  }

  return res;
}

export function timeDiff(current: Date, previous: Date) {
  var msPerMinute = 60 * 1000;
  var msPerHour = msPerMinute * 60;
  var msPerDay = msPerHour * 24;
  var msPerMonth = msPerDay * 30;
  var msPerYear = msPerDay * 365;

  var elapsed = current.getTime() - previous.getTime();

  if (elapsed < msPerMinute) {
    return '刚刚';
  } else if (elapsed < msPerHour) {
    return Math.round(elapsed / msPerMinute) + '分钟前';
  } else if (elapsed < msPerDay) {
    return Math.round(elapsed / msPerHour) + '小时前';
  } else if (elapsed < msPerMonth) {
    return '大约' + Math.round(elapsed / msPerDay) + '天前';
  } else if (elapsed < msPerYear) {
    return '大约' + Math.round(elapsed / msPerMonth) + '个月前';
  } else {
    return '大约' + Math.round(elapsed / msPerYear) + '年前';
  }
}
