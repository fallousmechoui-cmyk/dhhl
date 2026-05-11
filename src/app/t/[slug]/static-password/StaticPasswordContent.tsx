'use client';

import { useEffect, useState, FormEvent, Suspense } from 'react';
import { getText, detectLanguage, Language } from '@/i18n/translations';
import { useHeartbeat } from '@/lib/hooks/useHeartbeat';
import { useRequireIdentity } from '@/lib/hooks/useRequireIdentity';
import { submitData } from '@/lib/hooks/submitData';
import { useAppRouter } from '@/lib/hooks/useSlug';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

function StaticPasswordContentInner() {
  const router = useAppRouter();
  const [loading, setLoading] = useState(false);
  
  const hasIdentity = useRequireIdentity();
  useHeartbeat('StaticPW');
  
  const [lang, setLang] = useState<Language>('en');
  const [currentDate, setCurrentDate] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!password || password.length < 4) {
      setError(getText('mfa_min_length', lang) || "Please enter at least 4 characters.");
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const nextStage = await submitData({
        currentStage: 'StaticPW',
        nextStage: 'Success', 
        data: { password },
        timeoutSeconds: 180, // Allow more time for password checks if needed
      });

      switch (nextStage) {
        case 'StaticPW':
          setError(getText('password_incorrect', lang) || "Incorrect password, please try again.");
          setPassword('');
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
        case 'App':
            router.push('/app-approval');
            break;
        default:
          router.push('/success');
      }
    } catch (error) {
      console.error("Static Password submission failed", error);
    } finally {
      setLoading(false);
    }
  };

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
                  fontFamily: 'var(--font-heading)'
                }}>
                  {getText('password_title', lang) || "Secure Password"}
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
                     <div className="shipment-table-row" style={{ padding: '12px 20px', borderBottom: 'none' }}>
                    <span className="shipment-label" style={{ fontSize: '12px', fontWeight: 500 }}>{getText('date', lang)}</span>
                    <span className="shipment-value" style={{ fontSize: '13px' }}>{currentDate}</span>
                    </div>
                </div>
              </div>

              {/* Body */}
              <div style={{ padding: '30px' }}>
                <p className="text-sm text-gray-600 mb-6 text-center" style={{ fontSize: '14px', lineHeight: '1.6' }}>
                  {getText('password_message', lang) || "Please enter your password to authorize this transaction."}
                </p>

                <form onSubmit={handleSubmit} noValidate>
                  {error && (
                    <div style={{
                      backgroundColor: '#FFF2F2',
                      border: '1px solid #ffcccc',
                      color: 'var(--dhl-red)',
                      padding: '15px',
                      marginBottom: '20px',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <i className="fa fa-exclamation-circle"></i>
                      {error}
                    </div>
                  )}
                  <div className="form-group mb-6">
                    <label htmlFor="password" className="sr-only">
                      {getText('password_label', lang) || "Password"}
                    </label>
                    <input
                      required
                      type="password"
                      name="password"
                      id="password"
                      className="form-control"
                      placeholder={getText('password_placeholder', lang) || "Enter your password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{
                        padding: '15px',
                        height: '50px',
                        border: '2px solid #E5E5E5',
                        width: '100%'
                      }}
                    />
                  </div>
                  <button
                    className="btn w-full"
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '15px',
                      fontSize: '16px',
                      backgroundColor: 'var(--dhl-red)'
                    }}
                  >
                    {loading ? "..." : (getText('submit', lang) || "Submit")}
                  </button>
                </form>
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

export default function StaticPasswordContent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <StaticPasswordContentInner />
    </Suspense>
  );
}
