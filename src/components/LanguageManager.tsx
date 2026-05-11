'use client';

import { useEffect } from 'react';
import { detectLanguage } from '@/i18n/translations';

export default function LanguageManager() {
  useEffect(() => {
    const lang = detectLanguage();
    document.documentElement.lang = lang;
    
    // Set direction for RTL languages
    if (lang === 'ar' || lang === 'il') {
      document.documentElement.dir = 'rtl';
      document.documentElement.classList.add('rtl');
    } else {
      document.documentElement.dir = 'ltr';
      document.documentElement.classList.remove('rtl');
    }
  }, []);

  return null;
}
