import React from 'react';
import { useTranslation } from 'react-i18next';

export default function Hero() {
  const { t } = useTranslation();

  return (
    <section className="relative w-full min-h-[92vh] h-auto flex flex-col justify-between pt-20 pb-12 px-4 sm:px-6 lg:px-16">
      
      <video 
        autoPlay 
        loop 
        muted 
        playsInline 
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source src="/assets/backraubd_vedio.mp4" type="video/mp4" />
        <source src="/backraubd_vedio.mp4" type="video/mp4" />
        <source src="/backraubd_vedio" type="video/mp4" />
      </video>

      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#06080c]/60 via-[#06080c]/25 to-[#06080c]/90 pointer-events-none"></div>
      <div className="absolute inset-0 z-0 bg-black/20 pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center text-center mt-20 md:mt-32">
        
        <div className="inline-flex items-center gap-2 bg-[#06080c]/70 backdrop-blur-md border border-primary/30 px-4 py-1.5 rounded-full mb-6 animate-fade-in-up shadow-lg">
          <span className="w-2 h-2 bg-primary rounded-full animate-pulse shadow-[0_0_8px_rgba(56,189,248,1)]"></span>
          <span className="font-label-caps text-[11px] text-primary tracking-[0.2em] uppercase font-bold">{t('hero.tracking')}</span>
        </div>

        <h1 className="font-display-lg text-[42px] md:text-[64px] lg:text-[72px] text-white leading-[1.1] mb-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          {t('hero.title1')}
          <br />
          <span className="text-primary font-bold">{t('hero.title2')}</span>
        </h1>

        <p className="font-body-lg text-[16px] md:text-[18px] text-white/80 max-w-2xl leading-relaxed mb-10 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          {t('hero.desc')}
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
          <a href="#/quote" className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-fixed-dim text-background px-8 py-3.5 border border-primary font-label-caps text-[13px] tracking-widest font-bold transition-all duration-300 min-w-[200px] hover:shadow-[0_0_20px_rgba(0,194,203,0.4)] rounded-xl cursor-pointer">
            {t('hero.btn.quote')}
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </a>
          
          <a href="#services" className="inline-flex items-center justify-center gap-2 bg-transparent hover:bg-white/5 text-white px-8 py-3.5 border border-white/40 hover:border-white font-label-caps text-[13px] tracking-widest transition-all duration-300 min-w-[200px] rounded-xl cursor-pointer">
            {t('hero.btn.track')}
            <span className="material-symbols-outlined text-[18px] text-amber-500">cleaning_services</span>
          </a>
        </div>
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col md:flex-row items-end md:items-center justify-between gap-12 mt-auto pb-4">
        
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('services');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
            } else {
              window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' });
            }
          }}
          className="hidden [@media(min-width:768px)_and_(min-height:960px)]:flex flex-col items-center gap-1.5 opacity-80 hover:opacity-100 transition-all absolute left-1/2 -translate-x-1/2 -top-16 cursor-pointer group z-20"
          aria-label="Scroll down to services"
        >
          <span className="font-label-caps text-[9px] sm:text-[10px] tracking-[0.25em] uppercase text-white/75 group-hover:text-primary transition-colors font-bold">
            SCROLL
          </span>
          <div className="w-9 h-9 rounded-full border border-primary/40 group-hover:border-primary flex items-center justify-center transition-all bg-black/40 backdrop-blur-md shadow-lg group-hover:shadow-[0_0_20px_rgba(56,189,248,0.5)] group-hover:scale-110 animate-bounce">
            <span className="material-symbols-outlined text-[20px] text-amber-500">
              keyboard_arrow_down
            </span>
          </div>
        </button>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 w-full">
          <div className="flex flex-col gap-1 text-left md:text-center animate-fade-in-up" style={{ animationDelay: '400ms' }}>
            <span className="font-display-lg text-[32px] md:text-[36px] text-red-500 font-extrabold drop-shadow-[0_0_12px_rgba(239,68,68,0.5)]">{t('stat.1.val')}</span>
            <span className="font-body-md text-[13px] text-white/80">{t('stat.1.label')}</span>
          </div>
          
          <div className="flex flex-col gap-1 text-left md:text-center animate-fade-in-up" style={{ animationDelay: '500ms' }}>
            <span className="font-display-lg text-[32px] md:text-[36px] text-red-500 font-extrabold drop-shadow-[0_0_12px_rgba(239,68,68,0.5)]">{t('stat.2.val')}</span>
            <span className="font-body-md text-[13px] text-white/80">{t('stat.2.label')}</span>
          </div>
          
          <div className="flex flex-col gap-1 text-left md:text-center animate-fade-in-up" style={{ animationDelay: '600ms' }}>
            <span className="font-display-lg text-[32px] md:text-[36px] text-red-500 font-extrabold drop-shadow-[0_0_12px_rgba(239,68,68,0.5)]">{t('stat.3.val')}</span>
            <span className="font-body-md text-[13px] text-white/80">{t('stat.3.label')}</span>
          </div>
          
          <div className="flex flex-col gap-1 text-left md:text-center animate-fade-in-up" style={{ animationDelay: '700ms' }}>
            <span className="font-display-lg text-[32px] md:text-[36px] text-red-500 font-extrabold drop-shadow-[0_0_12px_rgba(239,68,68,0.5)]">{t('stat.4.val')}</span>
            <span className="font-body-md text-[13px] text-white/80">{t('stat.4.label')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
