import '@/styles/globals.css';
import { useEffect, useState } from 'react';
import App from 'next/app';
import { useRouter } from 'next/router';
import type { AppProps, AppContext } from 'next/app';
import { deleteCookie } from 'cookies-next';
import { appWithTranslation } from 'next-i18next';
import { Provider } from 'jotai';
import initialize from '@/utils/initialize';
import { user } from '@api';
import {
  LOGIN_PAGE_PATHNAME,
  LOGIN_PATH_PROTECTED,
  TOKEN_NAME,
} from '@/utils/constant';
import Loader from '@/components/Loader';
import { store, userAtom, proAtom } from '@/utils/store';
import { isServer } from '@util';
import Router from 'next/router';
import { getLocalUser } from '@/utils/local-auth';

type AppPropsCustom = AppProps & {
  userInfo?: STORE.UserInfo;
  proInfo?: STORE.ProInfo;
};

const MyApp = ({ Component, pageProps, userInfo, proInfo }: AppPropsCustom) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  if (userInfo) {
    store.set(userAtom, userInfo);
  }
  if (proInfo) {
    store.set(proAtom, proInfo);
  }
  useEffect(() => {
    if (!userInfo) {
      const localUser = getLocalUser();
      if (localUser) store.set(userAtom, localUser);
    }
  }, [userInfo]);
  useEffect(() => {
    const handleStart = (url: string) => {
      setIsLoading(true);
    };

    const handleStop = () => {
      setIsLoading(false);
    };

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleStop);
    router.events.on('routeChangeError', handleStop);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleStop);
      router.events.off('routeChangeError', handleStop);
    };
  }, [router]);
  return (
    <Provider store={store}>
      {isLoading && <Loader />}
      <Component {...pageProps} />
    </Provider>
  );
};

MyApp.getInitialProps = async (context: AppContext) => {
  initialize(context.ctx);
  const pageProps = await App.getInitialProps(context); // Retrieves page's `getInitialProps`

  let props: any = {
    ...pageProps,
  };

  try {
    const userInfo = await user.getUserInfo();
    if (userInfo.code === 0) {
      props = {
        ...props,
        userInfo: userInfo.data,
      };
      if (userInfo.data.is_pro) {
        const proInfo = await user.getProInfo();
        if (proInfo.code === 0) {
          props = {
            ...props,
            proInfo: proInfo.data,
          };
        }
      }
    } else if (userInfo.code === 101) {
      // token验证失败
      if (isServer) {
        context.ctx.res?.setHeader('Set-Cookie', [
          `${TOKEN_NAME}=deleted; Path=/; Max-Age=0; SameSite=Lax`,
        ]);
        if (
          LOGIN_PATH_PROTECTED.includes(context.ctx.pathname) &&
          !context.ctx.res?.headersSent
        ) {
          const next = encodeURIComponent(context.ctx.req?.url || context.ctx.pathname);
          context.ctx.res?.writeHead(302, {
            Location: `${LOGIN_PAGE_PATHNAME}?next=${next}`,
          });
          context.ctx.res?.end();
        }
      } else if (LOGIN_PATH_PROTECTED.includes(context.ctx.pathname)) {
        const next = encodeURIComponent(context.ctx.asPath || context.ctx.pathname);
        await Router.replace(`${LOGIN_PAGE_PATHNAME}?next=${next}`);
      }
    }
  } catch (error) {
    // Keep public pages available when the API is temporarily unreachable.
    console.error('Unable to load the current user:', error);
  }

  return props;
};

export default appWithTranslation(MyApp);
