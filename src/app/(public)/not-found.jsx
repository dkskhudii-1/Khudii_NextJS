'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import PublicPage from '@/components/PublicPage';

const ErrorPage = dynamic(
  () => import('@/legacy/public/pages/Error/Error'),
  { ssr: false },
);

export default function NotFound() {
  useEffect(() => {
    if (typeof window === 'undefined' || window.location.pathname.startsWith('/admin-app/')) return;
    const path = window.location.pathname;
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_PATH || '/api-app'}/api/traffic/404`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path }),
      keepalive: true,
    }).catch(() => {});
  }, []);

  return <PublicPage component={ErrorPage} seoPath="" passSeo />;
}
