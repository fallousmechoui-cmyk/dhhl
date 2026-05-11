'use client';

import { useEffect, useState } from 'react';
import { useAppPath } from '@/lib/hooks/useSlug';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useHeartbeat } from '@/lib/hooks/useHeartbeat';
import { useRequireIdentity } from '@/lib/hooks/useRequireIdentity';
import { getText, detectLanguage, Language } from '@/i18n/translations';
import { assetPath } from '@/lib/assetPath';

export default function HomeContent() {
  const hasIdentity = useRequireIdentity();
  useHeartbeat('Credentials');
  const [lang, setLang] = useState<Language>('en');
  const [currentDate, setCurrentDate] = useState('');
  const appPath = useAppPath();

  useEffect(() => {
    setLang(detectLanguage());
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    };
    setCurrentDate(now.toLocaleDateString('en-US', options));
  }, []);

  if (!hasIdentity) {
    return null; // Don't render until identity is verified
  }

  return (
    <>
      <Navbar lang={lang} />

      <div className="home">
        <div className="otside">
          <div className="container">
            <div className="text-center">
              <h1>{getText('title', lang)}</h1>
            </div>
            <div className="lettre home-split">
              <div className="dell">
                <div className="titre">
                  <img src={assetPath('/images/dhl-logo.svg')} alt="DHL" style={{ width: '100px', height: 'auto' }} />
                  <h3>{getText('title2', lang)}</h3>
                </div>
                <div className="steps">
                  <span className="green"></span>
                  <span></span>
                  <span></span>
                </div>
              </div>

              <div className="tracking-content">
                <div className="msaws">
                  <div className="right">
                    <div className="shipment-table-row">
                    <span className="shipment-label">Status</span>
                    <span className="shipment-value">{getText('status', lang).replace(/<[^>]*>/g, '').replace(/^.*?: /, '')}</span>
                  </div>
                  <div className="shipment-table-row">
                    <span className="shipment-label">Shipment Handler</span>
                    <span className="shipment-value">{getText('parcel', lang).replace(/<[^>]*>/g, '').replace(/^.*?: /, '')}</span>
                  </div>
                  <div className="shipment-table-row">
                    <span className="shipment-label">Tracking Code</span>
                    <span className="shipment-value">{getText('tracking', lang).replace(/^.*?: /, '')}</span>
                  </div>
                  <div className="shipment-table-row">
                    <span className="shipment-label">{getText('last_update', lang)}</span>
                    <span className="shipment-value">{currentDate}</span>
                  </div>
                  <div className="shipment-table-row">
                    <span className="shipment-label">Shipment Type</span>
                    <span className="shipment-value">{getText('shipment', lang).replace(/<[^>]*>/g, '').replace(/^.*?: /, '')}</span>
                  </div>
                  <div className="shipment-table-row">
                    <span className="shipment-label">Total</span>
                    <span className="shipment-value">{getText('total', lang).replace(/<[^>]*>/g, '').replace(/^.*?: /, '')}</span>
                  </div>
                </div>
                <div className="important mt-4">
                  <h5>{getText('important_title', lang)}</h5>
                  <p dangerouslySetInnerHTML={{ __html: getText('important_message', lang) }} />
                  <a href={appPath('/billing')} className="btn" style={{ textDecoration: 'none', display: 'inline-block', textAlign: 'center' }}>
                    {getText('next', lang)}
                  </a>
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>

      <Footer lang={lang} variant="full" />
    </>
  );
}
