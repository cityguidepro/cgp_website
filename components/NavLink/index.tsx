import React from 'react';

type Props = {
  children?: React.ReactNode;
  href?: string;
};

function compare(a: string, b: string) {
  return String(a).replace(/\/$/, '') === String(b).replace(/\/$/, '');
}

const PageContent: React.FC<Props> = ({ children, ...props }) => {
  return (
    <a href="/404" {...props}>
      {children}
    </a>
  );
};

export default PageContent;
