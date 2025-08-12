'use client';

import { MainNav } from '../navigation/main-nav';
import { SiteFooter } from '../navigation/site-footer';
import { useSession } from 'next-auth/react';

interface MarketingLayoutProps {
  children: React.ReactNode;
}

export function MarketingLayout({ children }: MarketingLayoutProps) {
  const { data: session } = useSession();

  return (
    <div className="flex min-h-screen flex-col">
      <MainNav user={session?.user} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
