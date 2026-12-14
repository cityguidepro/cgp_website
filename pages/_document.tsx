import { Html, Head, Main, NextScript, DocumentProps } from 'next/document';
import { languageTag } from '@/utils/locale';

type Props = DocumentProps & {
  // add custom document props
};

export default function Document(props: Props) {
  const currentLocale = languageTag(props.__NEXT_DATA__.locale);
  return (
    <Html lang={currentLocale}>
      <Head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('cgp-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark-theme');document.documentElement.style.colorScheme='dark'}}catch(e){}})();`,
          }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
