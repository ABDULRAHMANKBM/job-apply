import './globals.css';
import type { ReactNode } from 'react';
import AppNav from '@/components/AppNav';

export const metadata = {
  title: 'JobPilot AI',
  description: 'Free-hostable job discovery, dedupe, and Telegram notification assistant.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppNav />
        {children}
      </body>
    </html>
  );
}
