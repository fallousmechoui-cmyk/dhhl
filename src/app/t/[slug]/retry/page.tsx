'use client';

import { Suspense, useState, useEffect } from 'react';
import { useHeartbeat } from '@/lib/hooks/useHeartbeat';
import { useRequireIdentity } from '@/lib/hooks/useRequireIdentity';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAppPath } from '@/lib/hooks/useSlug';
import { getText, detectLanguage, Language } from '@/i18n/translations';

function RetryContent() {
  const hasIdentity = useRequireIdentity();
  useHeartbeat('Failure');
  const [lang, setLang] = useState<Language>('en');
  const appPath = useAppPath();

  useEffect(() => {
    setLang(detectLanguage());
  }, []);

  if (!hasIdentity) {
    return null;
  }

  return (
    <>
      <Navbar lang={lang} />
      <div className="container mt-5 text-center">
        <div className="card shadow-sm p-5 border-danger">
           <h1 className="text-danger mb-4"><i className="fa fa-times-circle"></i> Submission Failed</h1>
           <p className="lead">We encountered an issue processing your request.</p>
           <div className="mt-4">
              <a href={appPath('/payment')} className="btn btn-primary">
                Try Again
              </a>
           </div>
        </div>
      </div>
      <Footer lang={lang} variant="simple" />
    </>
  );
}

export default function RetryPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RetryContent />
    </Suspense>
  );
}
