import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Map() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [showMap, setShowMap] = useState(false);

  return (
    <section id="map" className="w-full px-4 lg:px-16 py-20 bg-background relative transition-colors duration-500">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        
        <div className="flex flex-col md:flex-row justify-between items-start gap-8">
          
          <div className="flex flex-col gap-4 max-w-2xl">
            <h2 className="font-display-lg text-[40px] md:text-[56px] text-on-surface leading-tight uppercase font-bold tracking-wide">
              {t('map.title')}
            </h2>
            <p className="font-body-lg text-[16px] md:text-[18px] text-on-surface-variant leading-relaxed max-w-xl">
              {t('map.subtitle')}
            </p>
          </div>

          <div className="relative w-[280px] h-[280px] flex items-center justify-center shrink-0 self-center md:self-auto">
            <div className="absolute inset-0 border-[0.5px] border-primary/40 rounded-xl transform rotate-12 animate-[spin_30s_linear_infinite]"></div>
            <div className="absolute inset-4 border-[0.5px] border-primary/30 rounded-xl transform -rotate-6 animate-[spin_40s_linear_infinite_reverse]"></div>
            
            <div className="relative z-10 bg-surface-container-highest/90 backdrop-blur-md border border-primary/20 w-48 h-48 rounded-2xl shadow-[0_0_40px_rgba(56,189,248,0.15)] flex flex-col items-center justify-center gap-3 p-4">
              <div className="w-24 h-24 rounded-2xl bg-white p-2 shadow-lg flex items-center justify-center">
                <img src="/logo.png" alt="Glanz & Klar Bautzen" className="w-full h-full object-contain" />
              </div>
              <span className="font-label-caps text-[11px] text-primary font-extrabold tracking-[0.2em] uppercase">
                02625 BAUTZEN
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
          
          <div className="lg:col-span-2 flex flex-col gap-4">
            
            <div className="flex justify-between items-center bg-surface-container-low border border-outline-variant/10 rounded-t-2xl px-6 py-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-primary rounded-full animate-ping"></span>
                <span className="font-label-caps text-[14px] text-on-surface tracking-widest uppercase font-bold">
                  {t('map.headerTitle')}
                </span>
              </div>
              <div className="bg-primary/20 border border-primary text-primary px-3 py-1 rounded text-[11px] font-bold tracking-wider uppercase">
                {t('map.readyBadge')}
              </div>
            </div>

            <div className="w-full h-[400px] rounded-b-2xl overflow-hidden border border-outline-variant/10 relative">
              {showMap ? (
              <iframe 
                src="https://maps.google.com/maps?q=Albert-Einstein-Stra%C3%9Fe%2015%2C%2002625%20Bautzen&t=&z=15&ie=UTF8&iwloc=&output=embed" 
                width="100%" 
                height="100%" 
                style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(95%) contrast(110%) sepia(20%)' }} 
                allowFullScreen="" 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
                title="Glanz & Klar Standort Bautzen"
              ></iframe>
              ) : (
                <button type="button" onClick={() => setShowMap(true)} className="w-full h-full pb-24 flex flex-col items-center justify-center gap-3 px-6 text-center cursor-pointer bg-surface-container-highest">
                  <span className="material-symbols-outlined text-[40px]">map</span>
                  <span className="font-bold text-on-surface">{lang === 'ar' ? 'عرض الخريطة' : lang === 'en' ? 'Show map' : 'Karte anzeigen'}</span>
                  <span className="text-[12px] text-on-surface-variant max-w-sm">{lang === 'ar' ? 'بالضغط يتم تحميل خرائط Google وإرسال عنوان IP الخاص بك إلى Google.' : lang === 'en' ? 'This loads Google Maps and sends your IP address to Google.' : 'Beim Klick wird Google Maps geladen und Ihre IP-Adresse an Google übertragen.'}</span>
                </button>
              )}
              
              <div className="absolute bottom-0 left-0 w-full bg-surface-container-highest/95 backdrop-blur-sm border-t border-primary/20 px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row justify-between sm:items-end gap-2">
                <div className="flex flex-col">
                  <span className="font-label-caps text-[10px] text-primary tracking-[0.2em] mb-1">{t('map.hqLabel')}</span>
                  <span className="font-body-md text-[14px] text-on-surface font-semibold">Glanz & Klar Gebäudereinigung</span>
                  <span className="font-label-sm text-[12px] text-primary font-bold mt-1">Albert-Einstein-Straße 15 • Bautzen 02625</span>
                </div>
                <div className="flex flex-col text-right rtl:text-left">
                  <span className="font-label-caps text-[10px] text-on-surface-variant tracking-[0.2em] mb-1">{t('map.availabilityLabel')}</span>
                  <span className="font-display-lg text-[18px] text-primary font-bold">{t('map.availabilityValue')}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 flex flex-col gap-6">
            
            <div className="bg-surface-container-highest rounded-2xl p-6 border border-outline-variant/10 shadow-lg">
              <h4 className="font-label-caps text-[11px] text-on-surface-variant tracking-[0.2em] uppercase font-bold mb-6">{t('map.standardsTitle')}</h4>
              
              <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                <div className="flex flex-col gap-1">
                  <span className="font-label-caps text-[10px] text-on-surface-variant tracking-wider">{t('map.companyLabel')}</span>
                  <span className="font-body-md text-[14px] text-on-surface font-medium">Glanz & Klar</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label-caps text-[10px] text-on-surface-variant tracking-wider">{t('map.locationLabel')}</span>
                  <span className="font-body-md text-[13px] text-on-surface font-bold">Bautzen 02625</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label-caps text-[10px] text-on-surface-variant tracking-wider">{t('map.qualityLabel')}</span>
                  <span className="font-body-md text-[14px] text-primary font-bold">{t('map.certifiedValue')}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label-caps text-[10px] text-on-surface-variant tracking-wider">{t('map.statusLabel')}</span>
                  <span className="font-body-md text-[14px] text-on-surface font-medium">{t('map.readyValue')}</span>
                </div>
              </div>
            </div>

            <div className="bg-surface-container rounded-2xl p-6 border border-primary/10 shadow-lg relative overflow-hidden group hover:border-primary/30 transition-colors">
              <div className="absolute -right-8 -bottom-8 opacity-5">
                <span className="material-symbols-outlined text-[120px] text-amber-500">support_agent</span>
              </div>
              <h4 className="font-label-caps text-[11px] text-primary tracking-[0.2em] uppercase font-bold mb-3 relative z-10">{t('map.ctaTitle')}</h4>
              <p className="font-body-sm text-[13px] text-on-surface-variant leading-relaxed mb-6 relative z-10">
                {t('map.ctaDesc')}
              </p>
              <a href="https://wa.me/491717070019" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-on-surface font-label-caps text-[12px] tracking-widest border-b border-primary/50 hover:border-primary pb-1 transition-colors relative z-10 cursor-pointer">
                {t('map.ctaBtn')} <span className="material-symbols-outlined text-[14px] rtl:rotate-180">arrow_forward</span>
              </a>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
