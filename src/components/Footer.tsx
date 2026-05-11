'use client';

import { getText, Language } from '@/i18n/translations';
import { assetPath } from '@/lib/assetPath';

interface FooterProps {
  lang?: Language;
  variant?: 'full' | 'simple';
}

export default function Footer({ lang = 'en', variant = 'full' }: FooterProps) {
  if (variant === 'simple') {
    return (
      <div className="sous boso">
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-9">
              <img src={assetPath('/images/group.svg')} alt="" />
              <ul>
                <li>{getText('footer-menu-1', lang)}</li>
                <li>{getText('footer-menu-2', lang)}</li>
                <li>{getText('footer-menu-3', lang)}</li>
                <li>{getText('footer-menu-4', lang)}</li>
                <li>{getText('footer-menu-5', lang)}</li>
                <li>{getText('footer-menu-6', lang)}</li>
                <li>{getText('footer-menu-7', lang)}</li>
                <li>{getText('footer-menu-8', lang)}</li>
              </ul>
            </div>
            <div className="col-lg-3">
              <h6>{getText('follow-us', lang)}</h6>
              <img src={assetPath('/images/socio.png')} className="socio" alt="" />
            </div>
            <div className="text-center ss">{getText('copyright', lang)}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="fotter">
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-3 col-md-6 col-sm-6 col-12">
              <ul>
                <li className="power">{getText('footer-widget-1-header', lang)}</li>
                <li>{getText('footer-widget-1-1', lang)}</li>
                <li>{getText('footer-widget-1-2', lang)}</li>
                <li>{getText('footer-widget-1-3', lang)}</li>
                <li>{getText('footer-widget-1-4', lang)}</li>
              </ul>
            </div>
            <div className="col-lg-3 col-md-6 col-sm-6 col-12">
              <ul>
                <li className="active">{getText('footer-widget-2-header', lang)}</li>
                <li>{getText('footer-widget-2-1', lang)}</li>
                <li>{getText('footer-widget-2-2', lang)}</li>
                <li>{getText('footer-widget-2-3', lang)}</li>
                <li>{getText('footer-widget-2-4', lang)}</li>
                <li>{getText('footer-widget-2-5', lang)}</li>
                <li>{getText('footer-widget-2-6', lang)}</li>
              </ul>
            </div>
            <div className="col-lg-3 col-md-6 col-sm-6 col-12">
              <ul>
                <li className="active">{getText('footer-widget-3-header', lang)}</li>
                <li>{getText('footer-widget-3-1', lang)}</li>
                <li>{getText('footer-widget-3-2', lang)}</li>
                <li>{getText('footer-widget-3-3', lang)}</li>
                <li>{getText('footer-widget-3-4', lang)}</li>
                <li>{getText('footer-widget-3-5', lang)}</li>
                <li>{getText('footer-widget-3-6', lang)}</li>
                <li>{getText('footer-widget-3-7', lang)}</li>
                <li>{getText('footer-widget-3-8', lang)}</li>
                <li>{getText('footer-widget-3-9', lang)}</li>
              </ul>
            </div>
            <div className="col-lg-3 col-md-6 col-sm-6 col-12">
              <ul>
                <li className="active">{getText('footer-widget-4-header', lang)}</li>
                <li>{getText('footer-widget-4-1', lang)}</li>
                <li>{getText('footer-widget-4-2', lang)}</li>
                <li>{getText('footer-widget-4-3', lang)}</li>
                <li>{getText('footer-widget-4-4', lang)}</li>
                <li>{getText('footer-widget-4-5', lang)}</li>
                <li>{getText('footer-widget-4-6', lang)}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="sous">
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-9">
              <img src={assetPath('/images/group.svg')} alt="" />
              <ul>
                <li>{getText('footer-menu-1', lang)}</li>
                <li>{getText('footer-menu-2', lang)}</li>
                <li>{getText('footer-menu-3', lang)}</li>
                <li>{getText('footer-menu-4', lang)}</li>
                <li>{getText('footer-menu-5', lang)}</li>
                <li>{getText('footer-menu-6', lang)}</li>
                <li>{getText('footer-menu-7', lang)}</li>
                <li>{getText('footer-menu-8', lang)}</li>
              </ul>
            </div>
            <div className="col-lg-3">
              <h6>{getText('follow-us', lang)}</h6>
              <img src={assetPath('/images/socio.png')} className="socio" alt="" />
            </div>
            <div className="text-center ss">{getText('copyright', lang)}</div>
          </div>
        </div>
      </div>
    </>
  );
}
