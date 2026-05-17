import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'JobPilot AI',
  description: 'Free-hostable job discovery, dedupe, and Telegram notification assistant.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="topbar">
          <a href="/" className="brand">JobPilot AI</a>
          <div className="navlinks"><a href="/search">Search</a><a href="/config">Config</a></div>
        </nav>
        {children}
      </body>
    </html>
  );
}
