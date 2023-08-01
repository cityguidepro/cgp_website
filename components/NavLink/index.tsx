import React from 'react';
import Link from 'next/link';

type Props = {
  children?: React.ReactNode;
  href?: string;
};

function compare(a: string, b: string) {
  return String(a).replace(/\/$/, '') === String(b).replace(/\/$/, '');
}

const NavLink: React.FC<Props> = ({ children, ...props }) => {
  return (
    <Link href="/404" {...props}>
      {children}
    </Link>
  );
};

export default NavLink;
