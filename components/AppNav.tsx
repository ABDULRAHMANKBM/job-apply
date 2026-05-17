"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from './LogoutButton';

export default function AppNav() {
  const pathname = usePathname();
  const isLogin = pathname === '/login';

  return (
    <nav className="topbar">
      <Link href={isLogin ? '/login' : '/'} className="brand">JobPilot AI</Link>
      {!isLogin ? (
        <div className="navlinks">
          <Link href="/search">Search</Link>
          <Link href="/config">Config</Link>
          <LogoutButton />
        </div>
      ) : null}
    </nav>
  );
}
