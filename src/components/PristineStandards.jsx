import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';

export default function PristineStandards({ onNavigateQuote }) {
  const { t } = useTranslation();
  const [activeOffers, setActiveOffers] = useState([]);

  useEffect(() => {
    let mounted = true;
    const loadOffers = async () => {
      try {
        const list = await api.getOffers(true);
        if (mounted && Array.isArray(list)) {
          setActiveOffers(list);
          return;
        }
      } catch {
        try {
          const saved = localStorage.getItem('gk_custom_offers');
          if (saved && mounted) {
            setActiveOffers(JSON.parse(saved).filter((o) => o.isActive !== false));
          }
        } catch {
        }
      }
    };
    loadOffers();
    return () => {
      mounted = false;
    };
  }, []);

  const standards = [
    {
      offerServiceId: 'srv-glass',
      icon: 'window',
      title: t('standards.card1.title'),
      price: t('standards.card1.price'),
      tag: t('standards.card1.tag'),
      img: '/assets/Architectural_window_squeegee_icon_20261021231605.jpg',
      desc: t('standards.card1.desc'),
      features: [
        t('standards.card1.f1'),
        t('standards.card1.f2'),
        t('standards.card1.f3'),
      ]
    },
    {
      offerServiceId: 'srv-office',
      icon: 'domain',
      title: t('standards.card2.title'),
      price: t('standards.card2.price'),
      tag: t('standards.card2.tag'),
      img: '/assets/Executive_office_desk_with_laptop_20261021231600.jpg',
      desc: t('standards.card2.desc'),
      features: [
        t('standards.card2.f1'),
        t('standards.card2.f2'),
        t('standards.card2.f3'),
      ]
    },
    {
      offerServiceId: 'srv-deep',
      icon: 'auto_awesome',
      title: t('standards.card3.title'),
      price: t('standards.card3.price'),
      tag: t('standards.card3.tag'),
      img: '/assets/Steam_sanitation_wand_nozzle_20261021231558.jpg',
      desc: t('standards.card3.desc'),
      features: [
        t('standards.card3.f1'),
        t('standards.card3.f2'),
        t('standards.card3.f3'),
      ]
    }
  ];

  return (
    <section id="standards" className="w-full px-4 lg:px-16 py-24 relative z-10 bg-background border-t border-outline-variant/10">
      <div className="max-w-7xl mx-auto flex flex-col gap-16">
        
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-surface-container-highest/80 border border-primary/30 px-4 py-1.5 rounded-full mb-4 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            <span className="font-label-caps text-[11px] text-primary tracking-[0.2em] uppercase font-bold">
              {t('standards.tag')}
            </span>
          </div>
          <h2 className="font-display-lg text-[32px] md:text-[48px] text-on-surface font-extrabold tracking-tight leading-tight">
            {t('standards.title')}
          </h2>
          <p className="font-body-lg text-[16px] md:text-[18px] text-on-surface-variant leading-relaxed mt-4">
            {t('standards.desc')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {standards.map((card, index) => {
            const matchedOffer = activeOffers.find((o) => o.serviceId === card.offerServiceId);
            return (
            <div 
              key={index}
              className="group flex flex-col justify-between frosted-glass-premium rounded-3xl p-8 border border-outline-variant/30 hover:border-primary/50 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2 relative overflow-hidden backdrop-blur-2xl"
            >
              <div className="absolute -top-16 -right-16 w-36 h-36 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all pointer-events-none"></div>

              <div>
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-surface-container-highest flex items-center justify-center text-amber-500 border border-outline-variant/30 group-hover:border-primary/50 transition-colors shadow-sm">
                    <span className="material-symbols-outlined text-[30px] font-light text-amber-500">{card.icon}</span>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="font-label-caps text-[11px] font-bold text-on-surface-variant bg-surface-container-highest px-3 py-1 rounded-full border border-outline-variant/20 tracking-wider">
                      {card.tag}
                    </span>
                    {matchedOffer && (
                      <span className="px-2.5 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-500 text-[10px] font-black tracking-wider">
                        -{matchedOffer.discountPercent}% {t('standards.discountLabel')}
                      </span>
                    )}
                  </div>
                </div>

                <div className="w-full h-44 rounded-2xl overflow-hidden mb-6 relative bg-surface-container-highest border border-outline-variant/30 group-hover:border-primary/40 transition-colors shadow-inner">
                  <img 
                    src={card.img} 
                    alt={card.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low/80 via-transparent to-transparent pointer-events-none"></div>
                </div>

                <h3 className="font-display-lg text-[24px] text-on-surface font-bold group-hover:text-primary transition-colors">
                  {card.title}
                </h3>
                <div className="mt-2 mb-4 flex items-baseline gap-3">
                  <span className="font-display-lg text-[28px] font-black text-red-500 tracking-tight drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]">
                    {card.price}
                  </span>
                  <span className="text-[11px] text-on-surface-variant font-medium">{t('standards.perDeployment')}</span>
                </div>

                <p className="font-body-md text-[14px] text-on-surface-variant leading-relaxed mb-6">
                  {card.desc}
                </p>

                <div className="space-y-3 pt-4 border-t border-outline-variant/20 mb-8">
                  {card.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2.5">
                      <span className="material-symbols-outlined text-amber-500 text-[18px] shrink-0 mt-0.5">check_circle</span>
                      <span className="font-body-md text-[13px] text-on-surface font-medium leading-snug">
                        {feat}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button 
                type="button"
                onClick={() => {
                  if (onNavigateQuote) {
                    onNavigateQuote();
                  } else {
                    window.location.hash = '#/quote';
                  }
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-surface-container-highest hover:bg-primary text-on-surface hover:text-background border border-outline-variant/30 hover:border-primary font-label-caps text-[12px] font-bold tracking-widest transition-all duration-300 flex items-center justify-center gap-2 group/btn shadow-sm cursor-pointer"
              >
                <span>{t('standards.learn')}</span>
                <span className="material-symbols-outlined text-[16px] group-hover/btn:translate-x-1 rtl:group-hover/btn:-translate-x-1 transition-transform">arrow_forward</span>
              </button>
            </div>
            );
          })}
        </div>

        <div className="frosted-glass-premium rounded-3xl p-8 sm:p-10 border border-primary/30 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
          <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left rtl:sm:text-right gap-5">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center text-amber-500 shadow-md shrink-0">
              <span className="material-symbols-outlined text-[36px] text-amber-500">request_quote</span>
            </div>
            <div>
              <span className="font-label-caps text-[11px] font-black text-primary tracking-[0.2em] uppercase">
                {t('standards.cta.badge')}
              </span>
              <h3 className="font-display-lg text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight mt-1">
                {t('standards.cta.title')}
              </h3>
              <p className="font-body-md text-sm text-on-surface-variant max-w-xl mt-1.5 leading-relaxed">
                {t('standards.cta.desc')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (onNavigateQuote) {
                onNavigateQuote();
              } else {
                window.location.hash = '#/quote';
              }
            }}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-primary hover:brightness-110 text-background font-label-caps text-xs sm:text-sm font-black tracking-widest transition-all duration-300 shadow-lg shadow-primary/25 hover:shadow-primary/40 flex items-center justify-center gap-3 shrink-0 group cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] text-background">tune</span>
            <span>{t('standards.cta.btn')}</span>
            <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">arrow_forward</span>
          </button>
        </div>

      </div>
    </section>
  );
}
