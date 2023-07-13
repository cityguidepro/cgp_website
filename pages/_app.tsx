import '@/styles/globals.css';
import App from 'next/app';
import type { AppProps, AppContext } from 'next/app';
import { appWithTranslation } from 'next-i18next';
import initialize from '@/utils/initialize';

const MyApp = ({ Component, pageProps }: AppProps) => (
  <Component {...pageProps} />
);

MyApp.getInitialProps = async (context: AppContext) => {
  initialize(context.ctx);
  const pageProps = await App.getInitialProps(context); // Retrieves page's `getInitialProps`

  let props: any = {
    ...pageProps,
  };

  return props;
};

export default appWithTranslation(MyApp);
