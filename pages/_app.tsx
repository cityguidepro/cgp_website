import Head from 'next/head';
import SearchMetadata from '@/components/SearchMetadata';
import '@/shared/cgp/theme.css';
import '@/shared/cgp/controls.css';
import '@/shared/cgp/admin.css';
import '@/shared/cgp/reader.css';
import '@/shared/cgp/channel-tabs.css';
import '@/shared/cgp/page-header.css';
import '@/shared/cgp/switch.css';
import '@/styles/globals.css';
import { languageTag } from '@/utils/locale';
import { useEffect, useState } from 'react';
import App from 'next/app';
import { useRouter } from 'next/router';
import type { AppProps, AppContext } from 'next/app';
import { authHeaders } from '@/utils/request';
import { appWithTranslation } from 'next-i18next';
import { Provider, createStore } from 'jotai';
import initialize from '@/utils/initialize';
import { user } from '@api';
import {
  LOGIN_PAGE_PATHNAME,
  LOGIN_PATH_PROTECTED,
  TOKEN_NAME,
} from '@/utils/constant';
import RouteProgress from '@/components/RouteProgress';
import BottomNav from '@/components/Dock/BottomNav';
import { CommunityFrame } from '@/components/Dock/Layout';
import { store, userAtom, proAtom } from '@/utils/store';
import { isServer } from '@util';
import Router from 'next/router';

type AppPropsCustom = AppProps & {
  userInfo?: STORE.UserInfo;
  proInfo?: STORE.ProInfo;
};

const MyApp = ({ Component, pageProps, userInfo, proInfo }: AppPropsCustom) => {
  const router = useRouter();
  useEffect(() => {
    const syncLanguage = () => {
      document.documentElement.lang = languageTag(Router.locale ?? router.locale);
    };
    syncLanguage();
    router.events.on('routeChangeComplete', syncLanguage);
    return () => router.events.off('routeChangeComplete', syncLanguage);
  }, [router.events, router.locale]);
  const shared =
    /^\/(explore|news|commerce-news|pal|demands|market|directory|sites|post|real-estate|ski-guide|local-service)(\/|$)/.test(
      router.pathname,
    ) ||
    /^\/dock\/(settings|notifications|publications(?:\/|$))/.test(router.pathname);
  const page = <Component {...pageProps} />;
  // Only the browser shares a store across navigations.
  const [session] = useState(() => {
    const current = isServer ? createStore() : store;
    current.set(userAtom, userInfo ?? null);
    current.set(proAtom, proInfo ?? null);
    return current;
  });
  useEffect(() => {
    session.set(userAtom, userInfo ?? null);
    session.set(proAtom, proInfo ?? null);
  }, [session, userInfo, proInfo]);
  return (
    <Provider store={session}>
      <Head><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" /></Head>
      <SearchMetadata />
      <RouteProgress />
      <BottomNav>{shared ? <CommunityFrame>{page}</CommunityFrame> : page}</BottomNav>
    </Provider>
  );
};

MyApp.getInitialProps = async (context: AppContext) => {
  const token = initialize(context.ctx);
  const pageProps = await App.getInitialProps(context); // Retrieves page's `getInitialProps`

  let props: any = {
    ...pageProps,
  };

  if (!token) return props;
  const headers = authHeaders(token);
  try {
    const userInfo = await user.getUserInfo(headers);
    if (userInfo.code === 0) {
      props = {
        ...props,
        userInfo: userInfo.data,
      };
      if (userInfo.data.is_pro) {
        const proInfo = await user.getProInfo(headers);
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
          const next = encodeURIComponent(
            context.ctx.req?.url || context.ctx.pathname,
          );
          context.ctx.res?.writeHead(302, {
            Location: `${LOGIN_PAGE_PATHNAME}?next=${next}`,
          });
          context.ctx.res?.end();
        }
      } else if (LOGIN_PATH_PROTECTED.includes(context.ctx.pathname)) {
        const next = encodeURIComponent(
          context.ctx.asPath || context.ctx.pathname,
        );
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
