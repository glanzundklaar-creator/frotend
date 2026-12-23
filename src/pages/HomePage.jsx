import React from 'react';
import { useTranslation } from 'react-i18next';
import Hero from '../components/Hero';
import Partners from '../components/Partners';
import Services from '../components/Services';
import Fleet from '../components/Fleet';
import Dashboard from '../components/Dashboard';
import Map from '../components/Map';
import FAQ from '../components/FAQ';

export default function HomePage({ onNavigateStandards, onNavigateQuote }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col w-full animate-fade-in">
      <Hero />
      <Partners />
      <Services />

      <section className="w-full px-4 lg:px-16 py-16 relative z-10 bg-background border-t border-outline-variant/10">
        <div className="max-w-7xl mx-auto">
          <div className="frosted-glass-premium rounded-3xl p-5 sm:p-8 md:p-12 border border-primary/30 flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left rtl:sm:text-right gap-6 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center text-amber-500 shadow-md shrink-0">
                <span className="material-symbols-outlined text-[36px] text-amber-500">verified</span>
              </div>
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-highest/60 border border-primary/30 text-primary font-label-caps text-[10px] font-bold tracking-widest uppercase mb-2">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                  <span>{t('home.standardsTeaser.badge')}</span>
                </div>
                <h3 className="font-display-lg text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
                  {t('home.standardsTeaser.title')}
                </h3>
                <p className="font-body-md text-sm text-on-surface-variant max-w-xl mt-2 leading-relaxed">
                  {t('home.standardsTeaser.desc')}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0 relative z-10">
              <button
                type="button"
                onClick={() => {
                  if (onNavigateStandards) {
                    onNavigateStandards();
                  } else {
                    window.location.hash = '#/standards';
                  }
                }}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-surface-container-highest/80 hover:bg-primary/20 text-on-surface hover:text-primary border border-outline-variant/30 font-label-caps text-xs font-bold tracking-wider transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px] text-amber-500">verified</span>
                <span>{t('home.standardsTeaser.btnStandards')}</span>
                <span className="material-symbols-outlined text-[16px] rtl:rotate-180 transition-transform">arrow_forward</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onNavigateQuote) {
                    onNavigateQuote();
                  } else {
                    window.location.hash = '#/quote';
                  }
                }}
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-primary hover:brightness-110 text-background font-label-caps text-xs font-black tracking-widest transition-all duration-300 shadow-lg shadow-primary/25 hover:shadow-primary/40 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">tune</span>
                <span>{t('home.standardsTeaser.btnQuote')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <Fleet />
      <Dashboard />
      <Map />
      <FAQ />
    </div>
  );
}
