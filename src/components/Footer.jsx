import React from 'react';
import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer id="contact" className="w-full bg-surface-container-low border-t border-outline-variant/20 pt-20 pb-12 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 lg:px-16">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-outline-variant/15">
          
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full overflow-hidden border border-primary/30 shadow-md bg-white p-1 flex items-center justify-center">
                <img src="/logo.png" alt="Glanz & Klar Logo" className="w-full h-full object-contain" />
              </div>
              <span className="font-display-lg text-[22px] font-extrabold text-on-surface tracking-tight">
                GLANZ <span className="text-primary font-black">& KLAR</span>
              </span>
            </div>

            <p className="font-body-md text-[14px] text-on-surface-variant leading-relaxed opacity-90 max-w-sm">
              {t('footer.motto')}
            </p>

            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-surface-container-highest border border-primary/30 self-start shadow-sm">
              <span className="material-symbols-outlined text-amber-500 text-[18px]">verified</span>
              <span className="font-label-caps text-[11px] font-bold text-on-surface tracking-wider uppercase">
                {t('footer.badge')}
              </span>
            </div>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-5">
            <h4 className="font-label-caps text-[12px] text-primary tracking-[0.2em] uppercase font-bold">
              {t('footer.nav.title')}
            </h4>
            <nav className="flex flex-col gap-2.5 font-body-md text-[13px] text-on-surface-variant">
              <a href="#/" className="hover:text-primary transition-colors cursor-pointer">{t('footer.nav.1')}</a>
              <a href="#services" className="hover:text-primary transition-colors cursor-pointer">{t('footer.nav.2')}</a>
              <a href="#/standards" className="hover:text-primary transition-colors cursor-pointer">{t('footer.nav.3')}</a>
              <a href="#/reviews" className="hover:text-primary transition-colors cursor-pointer">{t('nav.reviews')}</a>
              <a href="#/quote" className="hover:text-primary transition-colors cursor-pointer">{t('footer.nav.4')}</a>
              <a href="#map" className="hover:text-primary transition-colors cursor-pointer">{t('footer.nav.5')}</a>
            </nav>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-5">
            <h4 className="font-label-caps text-[12px] text-primary tracking-[0.2em] uppercase font-bold">
              {t('footer.services.title')}
            </h4>
            <nav className="flex flex-col gap-3 font-body-md text-[14px] text-on-surface-variant">
              <span className="hover:text-on-surface cursor-pointer transition-colors">{t('footer.services.1')}</span>
              <span className="hover:text-on-surface cursor-pointer transition-colors">{t('footer.services.2')}</span>
              <span className="hover:text-on-surface cursor-pointer transition-colors">{t('footer.services.3')}</span>
              <span className="hover:text-on-surface cursor-pointer transition-colors">{t('footer.services.4')}</span>
              <span className="hover:text-on-surface cursor-pointer transition-colors">{t('footer.services.5')}</span>
            </nav>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-5">
            <h4 className="font-label-caps text-[12px] text-primary tracking-[0.2em] uppercase font-bold">
              {t('footer.ateliers.title')}
            </h4>
            <div className="flex flex-col gap-3 font-body-md text-[13px] text-on-surface-variant leading-relaxed">
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-amber-500 text-[18px] shrink-0 mt-0.5">home_pin</span>
                <span>{t('footer.bautzen')}</span>
              </div>
              <a href={`mailto:${t('footer.email')}`} className="flex items-center gap-2.5 hover:text-primary transition-colors pt-2 cursor-pointer">
                <span className="material-symbols-outlined text-amber-500 text-[18px]">mail</span>
                <span>{t('footer.email')}</span>
              </a>
              <a href={`tel:${t('footer.phone')}`} className="flex items-center gap-2.5 hover:text-primary transition-colors cursor-pointer">
                <span className="material-symbols-outlined text-amber-500 text-[18px]">phone_in_talk</span>
                <span>{t('footer.phone')}</span>
              </a>

              <div className="flex items-center gap-3 pt-3">
                <span className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer">
                  <span className="material-symbols-outlined text-[18px] text-amber-500">public</span>
                </span>
                <span className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer">
                  <span className="material-symbols-outlined text-[18px] text-amber-500">apartment</span>
                </span>
                <span className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer">
                  <span className="material-symbols-outlined text-[18px] text-amber-500">smart_display</span>
                </span>
              </div>
            </div>
          </div>

        </div>

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left rtl:sm:text-right">
          <p className="font-label-sm text-[12px] text-on-surface-variant opacity-75">
            {t('footer.copy')}
          </p>
          <div className="flex items-center gap-6 font-label-sm text-[12px] text-on-surface-variant opacity-80">
            <a href="#/datenschutz" className="hover:text-primary transition-colors">{t('footer.privacy')}</a>
            <span>•</span>
            <a href="#/widerruf" className="hover:text-primary transition-colors">Vertrag widerrufen</a>
            <span>•</span>
            <a href="#/impressum" className="hover:text-primary transition-colors">{t('footer.impressum')}</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
