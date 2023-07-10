import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

type Props = {
  children?: React.ReactNode;
  title?: React.ReactNode;
  wrapClass?: string;
  footer?: React.ReactNode;
};

const Layout: React.FC<Props> = ({
  children,
  // title,
  wrapClass = '',
  footer,
}) => {
  return (
    <div id="app">
      <Header />

      {/* title */}
      {/* {title ? (
        <div className="bg-white">
          <div className="px-0 py-8 flex flex-col relative max-w-[1216px] lg:m-auto">
            {typeof title === 'string' ? (
              <div className="text-xl text-gray-800 font-semibold">{title}</div>
            ) : (
              title
            )}
          </div>
        </div>
      ) : null} */}

      <div className={`main ${wrapClass}`}>{children}</div>

      {/* footer */}

      <div className="footer">
        <Footer />
      </div>
      {/* {footer} */}
      {/* <Footer /> */}
    </div>
  );
};

export default Layout;
