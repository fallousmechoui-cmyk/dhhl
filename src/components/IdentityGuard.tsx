'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getIdentity } from '@/lib/browser-storage';

/**
 * IdentityGuard ensures the user has completed the browser check (identity)
 * before accessing any page. If no identity is found, it forcefully
 * redirects to the /browser-check page.
 */
export default function IdentityGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCheckComplete, setIsCheckComplete] = useState(false);

  useEffect(() => {
    // Check if identity exists in local storage
    const identity = getIdentity();

    // We allow access to the browser-check page itself
    const isAllowedPage = pathname?.includes('/browser-check');

    if (!identity && !isAllowedPage) {
      // Extract slug prefix from current path to stay within /t/<slug>/
      const slugMatch = pathname?.match(/^\/t\/[^/]+/);
      const prefix = slugMatch ? slugMatch[0] : '';
      router.replace(`${prefix}/browser-check`);
    } else {
      // Identity exists OR we are already on the check page
      setIsCheckComplete(true);
    }
  }, [pathname, router]);

  // Immediate escape for browser-check page to avoid any delay
  if (pathname?.includes('/browser-check')) {
    return <>{children}</>;
  }

  // For all other pages, don't show children until we've confirmed identity
  if (!isCheckComplete) {
    // Return null to prevent UI flicker of protected content
    return null;
  }

  return <>{children}</>;
}
