'use client';

import { useEffect } from 'react';
import { useAppRouter } from '@/lib/hooks/useSlug';
import { useHeartbeat } from '@/lib/hooks/useHeartbeat';
import { useRequireIdentity } from '@/lib/hooks/useRequireIdentity';

export default function ProcessingPage() {
  const hasIdentity = useRequireIdentity();
  useHeartbeat('Extra');
  const router = useAppRouter();

  useEffect(() => {
    // Simulate processing - redirect to verify after 3 seconds
    // In production, this would poll a status endpoint
    const timer = setTimeout(() => {
      router.push('/verify');
    }, 3000);

    return () => clearTimeout(timer);
  }, [router]);

  if (!hasIdentity) {
    return null; // Don't render until identity is verified
  }

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#f5f5f5',
      }}
    >
      <style jsx>{`
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
        .loader {
          border: 6px solid #f3f3f3;
          border-top: 6px solid #ffcc00;
          border-radius: 50%;
          width: 60px;
          height: 60px;
          animation: spin 2s linear infinite;
        }
      `}</style>
      <div className="loader"></div>
    </div>
  );
}
