import { useEffect, useState } from 'react';
import { Language } from '@/i18n/translations';
import { getGeo } from '@/lib/browser-storage';
import { assetPath } from '@/lib/assetPath';

interface NavbarProps {
  lang?: Language;
}

export default function Navbar({ lang = 'en' }: NavbarProps) {
  const [country, setCountry] = useState<string>('');

  useEffect(() => {
    const geo = getGeo();
    if (geo?.countryName) {
      setCountry(geo.countryName);
    }
  }, []);

  return (
    <div className="navbar">
      <div className="container-fluid">
        <div className="topping" style={{ borderBottom: 'none', paddingBottom: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <img src={assetPath('/images/dhl-logo.svg')} alt="DHL Logo" style={{ height: '45px' }} />
          
          {country && (
            <div className="country-display" style={{ 
              fontWeight: 'bold', 
              color: '#d40511', // DHL Red
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <i className="fa fa-globe" style={{ fontSize: '16px' }}></i>
              <span>{country}</span>
            </div>
          )}
        </div>
        <div className="bottomin" style={{ display: 'none' }}>
          {/* Menu items removed as per strict new design */}
        </div>
      </div>
    </div>
  );
}
