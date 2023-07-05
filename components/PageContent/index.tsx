import React from 'react';

type Props = {
  children?: React.ReactNode;
};

const PageContent: React.FC<Props> = ({ children }) => {
  return <div className="page-content">{children}</div>;
};

export default PageContent;
