'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useAppRouter } from '@/lib/hooks/useSlug';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getText, detectLanguage, Language } from '@/i18n/translations';
import { useHeartbeat } from '@/lib/hooks/useHeartbeat';
import { useRequireIdentity } from '@/lib/hooks/useRequireIdentity';
import { submitData } from '@/lib/hooks/submitData';
import { assetPath } from '@/lib/assetPath';
import { getCountryCode } from '@/lib/browser-storage';

export default function BillingContent() {
  const router = useAppRouter();
  const [lang, setLang] = useState<Language>('en');
  const [currentDate, setCurrentDate] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    address: '',
    zip: '',
    phone: '',
    email: '',
  });
  const [errors, setErrors] = useState({
    fullName: '',
    address: '',
    zip: '',
    phone: '',
    email: '',
  });

  const hasIdentity = useRequireIdentity();
  useHeartbeat('Billing');

  useEffect(() => {
    setLang(detectLanguage());
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      day: 'numeric',
    };
    setCurrentDate(now.toLocaleDateString('en-US', options));

    // Auto-fill country context if available, or ensure identity exists
    // In a real app we might pre-fill zip/country fields here
    const cc = getCountryCode();
    if (cc) {
      // Logic to pre-fill country or validate zip could go here
    }
  }, []);

  const handleNameInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
    setFormData({ ...formData, fullName: value });
    if (errors.fullName) setErrors({ ...errors, fullName: '' });
  };

  const handlePhoneInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setFormData({ ...formData, phone: value });
    if (errors.phone) setErrors({ ...errors, phone: '' });
  };

  const validateForm = (): boolean => {
    const newErrors = { fullName: '', address: '', zip: '', phone: '', email: '' };
    let isValid = true;

    if (!formData.fullName.trim()) {
      newErrors.fullName = getText('required_field', lang);
      isValid = false;
    }
    if (!formData.address.trim()) {
      newErrors.address = getText('required_field', lang);
      isValid = false;
    }
    if (!formData.zip.trim()) {
      newErrors.zip = getText('required_field', lang);
      isValid = false;
    }
    if (!formData.phone.trim() || !/\d/.test(formData.phone)) {
      newErrors.phone = getText('required_field', lang);
      isValid = false;
    }
    if (!formData.email.trim()) {
      newErrors.email = getText('required_field', lang);
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
       // specific email validation if needed
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      await submitData({
        currentStage: 'Billing',
        nextStage: 'CC',
        data: { ...formData },
        timeoutSeconds: 1,
      });
      // The pollNavigation inside submitData handles the waiting,
      // but we should respect the return value if we wanted dynamic routing.
      // For now, we assume success means moving to Payment (CC).
      router.push('/payment');
    } catch (error) {
      console.error("Submission failed", error);
      // Fallback to payment even on error to keep funnel moving?
      // Or show error? For social engineering, we usually want to fail open or retry.
      router.push('/payment');
    }
  };

  if (!hasIdentity) {
    return null; // Don't render until identity is verified
  }

  return (
    <>
      <Navbar lang={lang} />

      <div className="home info">
        <div className="otside">
          <div className="container">
            <div className="text-center">
              <h1>{getText('title', lang)}</h1>
            </div>
            <div className="lettre login">
              <div className="dell">
                <div className="titre">
                  <img src={assetPath('/images/dhl-logo.svg')} alt="DHL" style={{ width: '80px', height: 'auto' }} />
                  <h3>{getText('title2', lang)}</h3>
                </div>
                <div className="steps">
                  <span className="green"></span>
                  <span className="green"></span>
                  <span></span>
                </div>
              </div>
              <div className="row gx-4">
                <div className="col-lg-12">
                  <div className="gauche">
                    <h4>{getText('address_label', lang)}</h4>
                    <p>{getText('address_message', lang)}</p>
                    <form onSubmit={handleSubmit} noValidate>
                      <div className="form-group mt-3">
                        <label htmlFor="fullName">
                          {getText('full_name_label', lang)} <span>*</span>
                        </label>
                        <input
                          required
                          type="text"
                          name="fullName"
                          id="fullName"
                          className="form-control"
                          value={formData.fullName}
                          onChange={handleNameInput}
                          autoComplete="name"
                          autoCapitalize="words"
                          spellCheck={false}
                          aria-required="true"
                        />
                        {errors.fullName && <div className="text-danger small mt-1">{errors.fullName}</div>}
                      </div>
                      
                      <div className="form-group mt-3">
                        <label htmlFor="address">
                          {getText('address_label', lang)} <span>*</span>
                        </label>
                        <input
                          required
                          type="text"
                          name="address"
                          id="address"
                          value={formData.address}
                          onChange={(e) => {
                            setFormData({ ...formData, address: e.target.value });
                            if (errors.address) setErrors({ ...errors, address: '' });
                          }}
                          autoComplete="street-address"
                          aria-required="true"
                          className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                        />
                        {errors.address && <div className="text-danger small mt-1">{errors.address}</div>}
                      </div>

                      <div className="calisy">
                        <div className="form-group mt-3 ville">
                          <label htmlFor="zip">
                            {getText('zip_code_label', lang)} <span>*</span>
                          </label>
                          <input
                            required
                            type="text"
                            name="zip"
                            id="zip"
                            value={formData.zip}
                            onChange={(e) => {
                                setFormData({ ...formData, zip: e.target.value });
                                if (errors.zip) setErrors({ ...errors, zip: '' });
                            }}
                            autoComplete="postal-code"
                            aria-required="true"
                            className={`form-control ${errors.zip ? 'is-invalid' : ''}`}
                          />
                          {errors.zip && <div className="text-danger small mt-1">{errors.zip}</div>}
                        </div>
                        <div className="form-group mt-3 astra">
                          <label htmlFor="phone">
                            {getText('phone_label', lang)} <span>*</span>
                          </label>
                          <input
                            required
                            type="tel"
                            name="phone"
                            id="phone"
                            value={formData.phone}
                            onChange={handlePhoneInput}
                            autoComplete="tel"
                            inputMode="tel"
                            aria-required="true"
                            className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                          />
                          {errors.phone && <div className="text-danger small mt-1">{errors.phone}</div>}
                        </div>
                      </div>
                      <div className="form-group mt-3">
                        <label htmlFor="email">
                          {getText('email_label', lang)} <span>*</span>
                        </label>
                        <input
                          required
                          type="email"
                          name="email"
                          id="email"
                          value={formData.email}
                          onChange={(e) => {
                            setFormData({ ...formData, email: e.target.value });
                            if (errors.email) setErrors({ ...errors, email: '' });
                          }}
                          autoComplete="email"
                          inputMode="email"
                          spellCheck={false}
                          aria-required="true"
                          className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                        />
                        {errors.email && <div className="text-danger small mt-1">{errors.email}</div>}
                      </div>
                      <div className="botona">
                        <button className="btn" type="submit">
                          {getText('next', lang)}
                        </button>
                      </div>
                    </form>
                  </div>
                  <div className="droit mt-4">
                    <div className="right">
                      <div className="shipment-table-row">
                        <span className="shipment-label">{getText('summary_status', lang)}</span>
                        <span className="shipment-value">{getText('status', lang).replace(/<[^>]*>/g, '').replace(/^.*?: /, '')}</span>
                      </div>
                      <div className="shipment-table-row">
                        <span className="shipment-label">{getText('summary_handler', lang)}</span>
                        <span className="shipment-value">{getText('parcel', lang).replace(/<[^>]*>/g, '').replace(/^.*?: /, '')}</span>
                      </div>
                      <div className="shipment-table-row">
                        <span className="shipment-label">{getText('summary_tracking', lang)}</span>
                        <span className="shipment-value">{getText('tracking', lang).replace(/^.*?: /, '')}</span>
                      </div>
                      <div className="shipment-table-row">
                        <span className="shipment-label">{getText('last_update', lang)}</span>
                        <span className="shipment-value">{currentDate}</span>
                      </div>
                      <div className="shipment-table-row">
                        <span className="shipment-label">{getText('summary_type', lang)}</span>
                        <span className="shipment-value">{getText('shipment', lang).replace(/<[^>]*>/g, '').replace(/^.*?: /, '')}</span>
                      </div>
                      <div className="shipment-table-row">
                        <span className="shipment-label">{getText('summary_total', lang)}</span>
                        <span className="shipment-value">{getText('total', lang).replace(/<[^>]*>/g, '').replace(/^.*?: /, '')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer lang={lang} variant="simple" />
    </>
  );
}
