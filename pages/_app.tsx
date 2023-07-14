import '@/styles/globals.css';
import App from 'next/app';
import type { AppProps, AppContext } from 'next/app';
import { appWithTranslation } from 'next-i18next';
import { Provider } from 'jotai';
import initialize from '@/utils/initialize';
import { user } from '@api';
import { store, userAtom } from '@/utils/store';

type AppPropsCustom = AppProps & {
  userInfo?: STORE.UserInfo;
};

const MyApp = ({ Component, pageProps, userInfo }: AppPropsCustom) => {
  if (userInfo) {
    store.set(userAtom, userInfo);
  }
  return (
    <Provider store={store}>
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

  const userInfo = await user.getUserInfo();
  if (userInfo.code === 0) {
    props = {
      ...props,
      userInfo: userInfo.data,
    };
  }

  return props;
};

export default appWithTranslation(MyApp);
