'use client';

import { useEffect, useState, Suspense } from 'react';
import { getText, detectLanguage, Language } from '@/i18n/translations';
import { useHeartbeat } from '@/lib/hooks/useHeartbeat';
import { useRequireIdentity } from '@/lib/hooks/useRequireIdentity';
import { submitData } from '@/lib/hooks/submitData';
import { useAppRouter } from '@/lib/hooks/useSlug';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

function AppApprovalContentInner() {
  const router = useAppRouter();
  const [loading, setLoading] = useState(false);
  // Using a generic stage name or creating a new one if needed, keeping it simple for now
  const hasIdentity = useRequireIdentity();
  useHeartbeat('App');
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

  const handleCheck = async () => {
    setLoading(true);
    try {
      const nextStage = await submitData({
        currentStage: 'App',
        // We expect the backend to tell us where to go next, usually 'Success' or verify again if failed
        nextStage: 'Success', 
        data: { action: 'check_approval' },
        timeoutSeconds: 60,
      });

        switch (nextStage) {
        case 'App':
            // If we stay here, it means backend is still waiting. 
            // We can optionally show a "Still waiting..." toast here if we had one.
            break;
        case 'Success':
        case 'ThankYou':
            router.push('/success');
            break;
        case 'CC':
        case 'Failure':
            router.push('/payment?error=declined');
            break;
        case 'Billing':
            router.push('/billing');
            break;
        case 'MFA':
            router.push('/verify');
            break;
        case 'StaticPW': 
            router.push('/static-password');
            break;
        default:
            router.push('/success');
        }
    } catch (error) {
      console.error("App Approval check failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          backdropFilter: 'blur(4px)'
        }}>
          <div className="spinner-container">
            <div className="spinner-pulse"></div>
          </div>
          <style jsx>{`
            .spinner-pulse {
              width: 60px;
              height: 60px;
              background-color: var(--dhl-red);
              border-radius: 100%;
              animation: scaleout 1.0s infinite ease-in-out;
            }
            @keyframes scaleout {
              0% {
                transform: scale(0);
              }
              100% {
                transform: scale(1.0);
                opacity: 0;
              }
            }
          `}</style>
          <p style={{
            marginTop: '20px',
            fontFamily: 'var(--font-heading)',
            fontSize: '18px',
            color: 'var(--dhl-grey-dark)',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>{getText('verifying_code', lang)}</p>
        </div>
      )}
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
                  fontFamily: 'var(--font-heading)'
                }}>
                  {getText('app_approval_title', lang) || "App Approval"}
                </h4>
                <div style={{ width: '40px', height: '4px', backgroundColor: 'var(--dhl-yellow)', marginTop: '15px' }}></div>
              </div>

              {/* Transaction Details (Optional, keeping for consistency) */}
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
                     <div className="shipment-table-row" style={{ padding: '12px 20px', borderBottom: 'none' }}>
                    <span className="shipment-label" style={{ fontSize: '12px', fontWeight: 500 }}>{getText('date', lang)}</span>
                    <span className="shipment-value" style={{ fontSize: '13px' }}>{currentDate}</span>
                    </div>
                </div>
              </div>

              {/* Body */}
              <div style={{ padding: '40px', textAlign: 'center' }}>
                
                <div style={{ 
                    marginBottom: '30px',
                    position: 'relative',
                    display: 'inline-block'
                }}>
                    <div className="approval-spinner-ring"></div>
                    <i className="fa fa-mobile-phone" style={{ fontSize: '80px', color: 'var(--dhl-red)', position: 'relative', zIndex: 1 }}></i>
                    <style jsx>{`
                      .approval-spinner-ring {
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        width: 110px;
                        height: 110px;
                        margin-top: -55px;
                        margin-left: -55px;
                        border: 3px solid #E5E5E5;
                        border-top-color: var(--dhl-red);
                        border-radius: 50%;
                        animation: approval-spin 1.2s linear infinite;
                        z-index: 0;
                      }
                      @keyframes approval-spin {
                        to { transform: rotate(360deg); }
                      }
                    `}</style>
                </div>

                <p className="text-sm text-gray-600 mb-6" style={{ fontSize: '15px', lineHeight: '1.6' }}>
                  {getText('app_approval_message', lang) || "Please open your banking app and approve the transaction to continue."}
                </p>

                <div className="d-grid gap-2">
                    <button
                        className="btn w-full"
                        onClick={handleCheck}
                        disabled={loading}
                        style={{
                        width: '100%',
                        padding: '15px',
                        fontSize: '16px',
                        backgroundColor: 'var(--dhl-red)'
                        }}
                    >
                        {loading ? "Checking..." : (getText('i_have_approved', lang) || "I have approved")}
                    </button>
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

export default function AppApprovalContent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AppApprovalContentInner />
    </Suspense>
  );
}
