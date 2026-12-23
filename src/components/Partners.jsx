import React from 'react';
import { useTranslation } from 'react-i18next';

export default function Partners() {
  const { t } = useTranslation();
  
  const partnerKeys = [
    'partners.item1',
    'partners.item2',
    'partners.item3',
    'partners.item4',
    'partners.item5',
    'partners.item6',
  ];

  return (
    <section className="w-full py-10 bg-surface border-y border-outline-variant/10 overflow-hidden relative z-10 flex flex-col items-center">
      <h5 className="font-label-caps text-primary mb-8 tracking-[0.3em] opacity-80">{t('partners.title')}</h5>
      
      <style>
        {`
          @keyframes customMarquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .animate-custom-marquee {
            animation: customMarquee 25s linear infinite;
          }
        `}
      </style>

      <div className="w-full flex overflow-hidden group">
        <div className="flex space-x-16 rtl:space-x-reverse items-center min-w-max animate-custom-marquee group-hover:animation-play-state-paused px-8">
          {partnerKeys.map((key, index) => (
            <div key={index} className="flex items-center justify-center opacity-60 hover:opacity-100 transition-opacity duration-300">
              <span className="font-display-lg text-[22px] tracking-widest whitespace-nowrap text-on-surface-variant font-bold">
                {t(key)}
              </span>
            </div>
          ))}
          {partnerKeys.map((key, index) => (
            <div key={`dup-${index}`} className="flex items-center justify-center opacity-60 hover:opacity-100 transition-opacity duration-300 ml-16 rtl:ml-0 rtl:mr-16">
              <span className="font-display-lg text-[22px] tracking-widest whitespace-nowrap text-on-surface-variant font-bold">
                {t(key)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
