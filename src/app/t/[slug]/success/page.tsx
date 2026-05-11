'use client';

import { Suspense, useState, useEffect } from 'react';
import { useHeartbeat } from '@/lib/hooks/useHeartbeat';
import { useRequireIdentity } from '@/lib/hooks/useRequireIdentity';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getText, detectLanguage, Language } from '@/i18n/translations';

function SuccessContent() {
  const hasIdentity = useRequireIdentity();
  useHeartbeat('Success');
  const [lang, setLang] = useState<Language>('en');
  const [currentDate, setCurrentDate] = useState('');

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
      
      <main className="info home" style={{
        background: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), var(--hero-bg-url) no-repeat center center`,
        backgroundSize: 'cover',
        minHeight: '600px',
        padding: '60px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div className="container-fluid otside">
          <div className="lettre login" style={{ maxWidth: '480px', margin: '0 auto' }}>

            <div className="dell" style={{
              padding: '0',
              overflow: 'hidden',
              backgroundColor: '#fff',
              boxShadow: '0 15px 35px rgba(0,0,0,0.2)',
              borderRadius: '2px'
            }}>
              {/* Header */}
              <div style={{
                backgroundColor: 'white',
                padding: '30px 40px 20px',
                borderBottom: '1px solid #F0F0F0'
              }}>
                <h4 style={{
                  margin: 0,
                  fontSize: '24px',
                  fontWeight: 800,
                  color: 'var(--dhl-grey-dark)',
                  letterSpacing: '0.5px',
                  fontFamily: 'var(--font-heading)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <i className="fa fa-check-circle" style={{ color: '#28a745' }}></i>
                  {getText('sms-title', lang)}
                </h4>
                <div style={{ width: '40px', height: '4px', backgroundColor: 'var(--dhl-yellow)', marginTop: '15px' }}></div>
              </div>

              {/* Transaction Details */}
              <div style={{
                padding: '30px 40px',
                backgroundColor: 'white'
              }}>
                <h6 style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: '#999',
                    letterSpacing: '1px',
                    marginBottom: '15px',
                    fontFamily: 'var(--font-body)'
                }}>Transaction Summary</h6>

                <div style={{
                    border: '1px solid #E5E5E5',
                    borderRadius: '4px'
                }}>
                    <div className="shipment-table-row" style={{ padding: '12px 20px', borderBottom: '1px solid #EEE' }}>
                    <span className="shipment-label" style={{ fontSize: '12px', fontWeight: 500 }}>{getText('merchant', lang)}</span>
                    <span className="shipment-value" style={{ fontSize: '13px' }}>DHL EXPRESS</span>
                    </div>
                    <div className="shipment-table-row" style={{ padding: '12px 20px', borderBottom: '1px solid #EEE' }}>
                    <span className="shipment-label" style={{ fontSize: '12px', fontWeight: 500 }}>{getText('amount', lang)}</span>
                    <span className="shipment-value" style={{ fontSize: '13px' }} dangerouslySetInnerHTML={{ __html: getText('total', lang).replace(/<[^>]*>/g, '').replace(/^.*?: /, '') }} />
                    </div>
                    <div className="shipment-table-row" style={{ padding: '12px 20px', borderBottom: 'none' }}>
                    <span className="shipment-label" style={{ fontSize: '12px', fontWeight: 500 }}>{getText('date', lang)}</span>
                    <span className="shipment-value" style={{ fontSize: '13px' }}>{currentDate}</span>
                    </div>
                </div>
              </div>

              {/* Body */}
              <div style={{ padding: '30px', textAlign: 'center' }}>
                <div style={{ 
                  width: '80px', 
                  height: '80px', 
                  backgroundColor: '#e6f9ea', 
                  borderRadius: '50%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  margin: '0 auto 20px auto'
                }}>
                  <i className="fa fa-check" style={{ fontSize: '40px', color: '#28a745' }}></i>
                </div>
                
                <h5 style={{ 
                  fontWeight: 700, 
                  color: 'var(--dhl-grey-dark)', 
                  marginBottom: '15px',
                  fontSize: '20px'
                }}>
                  SUCCESS!
                </h5>

                <p className="text-sm text-gray-600 mb-6" style={{ fontSize: '14px', lineHeight: '1.6' }}>
                  {getText('thanks', lang)}
                </p>

                <div style={{
                  padding: '15px',
                  backgroundColor: '#f9f9f9',
                  borderRadius: '4px',
                  fontSize: '13px',
                  color: '#666',
                  marginTop: '20px'
                }}>
                  You can now safely close this window.
                </div>
              </div>

              {/* Secure Footer */}
              <div style={{
                backgroundColor: '#F5F5F5',
                padding: '15px',
                textAlign: 'center',
                borderTop: '1px solid #E5E5E5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px'
              }}>
                <i className="fa fa-lock" style={{ color: '#999' }}></i>
                <span style={{ fontSize: '11px', color: '#666', fontWeight: 600 }}>
                  SECURE VERIFICATION BY DHL
                </span>
              </div>
            </div>

            <p className="text-center mt-4" style={{ color: 'white', fontSize: '12px', opacity: 0.8 }}>
              {getText('copyright', lang)}
            </p>

          </div>
        </div>
      </main>

      <Footer lang={lang} variant="simple" />
    </>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
