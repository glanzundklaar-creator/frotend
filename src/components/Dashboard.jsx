import React from 'react';
import { useTranslation } from 'react-i18next';

export default function Dashboard() {
  const { t } = useTranslation();

  return (
    <section id="dashboard" className="w-full px-4 lg:px-16 py-16 relative z-10 bg-background overflow-hidden font-body-md rounded-3xl mt-12 shadow-2xl max-w-[95%] mx-auto">
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary via-background to-background pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto flex flex-col gap-12 relative z-10">
        
        <div className="flex flex-col md:flex-row justify-between items-center bg-surface-container-low/50 backdrop-blur-md p-6 rounded-3xl border border-primary/10">
          <div>
            <h2 className="text-on-surface text-[28px] font-bold tracking-wide flex items-center gap-3">
              <span className="material-symbols-outlined text-amber-500 text-[32px]">verified</span>
              {t('dash.title')}
            </h2>
            <p className="text-on-surface-variant opacity-80 mt-1">{t('dash.desc')}</p>
          </div>
          <div className="mt-6 md:mt-0 flex gap-4 md:gap-8">
            <div className="flex flex-col items-center">
              <span className="text-[12px] opacity-70 text-on-surface-variant">{t('dash.stats.active')}</span>
              <span className="text-2xl font-black text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]">{t('dash.stats.active.val')}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[12px] opacity-70 text-on-surface-variant">{t('dash.stats.processed')}</span>
              <span className="text-2xl font-black text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]">{t('dash.stats.processed.val')}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[12px] opacity-70 text-on-surface-variant">{t('dash.stats.efficiency')}</span>
              <span className="text-2xl font-black text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]">{t('dash.stats.efficiency.val')}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center">
          
          <div className="w-full max-w-lg flex flex-col items-center text-center">
            <div className="w-full max-w-[460px] aspect-square rounded-3xl overflow-hidden border border-primary/20 shadow-2xl relative group bg-surface-container-low">
              <div className="absolute inset-0 bg-primary/10 rounded-full blur-[80px] pointer-events-none"></div>
              <img 
                src="/specialist.jpg" 
                alt={t('dash.anim1.title')} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute top-4 left-4 rtl:left-auto rtl:right-4 bg-background/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-primary/30 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                <span className="font-label-caps text-[11px] text-primary uppercase font-bold tracking-wider">{t('dash.badge1')}</span>
              </div>
            </div>
            <div className="max-w-md mt-6 bg-surface-container-low/80 backdrop-blur-md p-6 rounded-3xl border border-primary/10 shadow-xl relative z-10">
              <h3 className="font-display-lg text-on-surface text-[22px] mb-2 font-bold">{t('dash.anim1.title')}</h3>
              <p className="text-on-surface-variant text-sm leading-relaxed">{t('dash.anim1.desc')}</p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
