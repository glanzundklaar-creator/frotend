import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

export default function Navbar({ 
  isDark, 
  toggleTheme, 
  changeLanguage, 
  currentLang, 
  activePage = 'home', 
  onNavigate 
}) {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    if (settingsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [settingsOpen]);

  const handleNavClick = (page, sectionId = null) => {
    setMobileMenuOpen(false);
    setSettingsOpen(false);
    if (onNavigate) {
      onNavigate(page, sectionId);
    } else {
      if (page === 'home' && sectionId) {
        window.location.hash = `#${sectionId}`;
      } else {
        window.location.hash = `#/${page}`;
      }
    }
  };

  const handleSelectLanguage = (code) => {
    changeLanguage(code);
  };

  return (
    <header className="fixed top-0 w-full z-50 transition-all duration-500 py-2.5 sm:py-3 px-2.5 sm:px-6 lg:px-8 pointer-events-none">
      <div 
        className={`w-full max-w-[1440px] mx-auto rounded-2xl transition-all duration-500 pointer-events-auto flex items-center justify-between px-3 sm:px-6 lg:px-7 py-2.5 sm:py-3 border ${
          scrolled 
            ? 'bg-white/95 dark:bg-[#06080c]/90 backdrop-blur-2xl border-slate-200 dark:border-primary/25 shadow-[0_12px_35px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.5)]' 
            : 'bg-white/90 dark:bg-[#06080c]/75 backdrop-blur-xl border-slate-200/80 dark:border-outline-variant/30 shadow-[0_6px_25px_rgba(0,0,0,0.05)] dark:shadow-[0_6px_25px_rgba(0,0,0,0.3)]'
        }`}
      >
        <button 
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 sm:gap-3 group shrink-0 text-left rtl:text-right cursor-pointer"
        >
          <div className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full p-[1.5px] bg-gradient-to-tr from-primary via-silver to-primary/40 shadow-md group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full rounded-full overflow-hidden bg-white p-1 flex items-center justify-center">
              <img src="/logo.png" alt="Glanz & Klar Logo" className="w-full h-full object-contain" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-primary rounded-full border-2 border-white dark:border-surface animate-pulse"></span>
          </div>
          <div className="flex flex-col">
            <span className="font-display-lg text-[16px] sm:text-[19px] tracking-tight font-extrabold text-slate-900 dark:text-on-surface leading-tight whitespace-nowrap">
              GLANZ <span className="text-primary font-black">& KLAR</span>
            </span>
            <span className="font-label-caps text-[8.5px] sm:text-[9px] text-slate-500 dark:text-on-surface-variant tracking-[0.16em] uppercase font-semibold opacity-90 whitespace-nowrap hidden min-[540px]:block">
              Albert-Einstein-Straße 15 • Bautzen 02625
            </span>
          </div>
        </button>

        <nav className="hidden xl:flex items-center gap-1.5 2xl:gap-3 px-2">
          <button 
            onClick={() => handleNavClick('home')}
            className={`font-label-caps text-[11px] 2xl:text-[12px] font-bold tracking-wider px-2.5 py-1.5 rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer ${
              activePage === 'home' 
                ? 'text-primary bg-primary/10 shadow-sm' 
                : 'text-slate-600 hover:text-primary hover:bg-slate-100/70 dark:text-on-surface-variant dark:hover:text-primary dark:hover:bg-surface-container-highest/40'
            }`}
          >
            {t('nav.home')}
          </button>

          <button 
            onClick={() => handleNavClick('home', 'services')}
            className="font-label-caps text-[11px] 2xl:text-[12px] font-bold tracking-wider px-2.5 py-1.5 rounded-lg text-slate-600 hover:text-primary hover:bg-slate-100/70 dark:text-on-surface-variant dark:hover:text-primary dark:hover:bg-surface-container-highest/40 transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            {t('nav.services')}
          </button>

          <button 
            onClick={() => handleNavClick('standards')}
            className={`font-label-caps text-[11px] 2xl:text-[12px] font-bold tracking-wider px-2.5 py-1.5 rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer ${
              activePage === 'standards'
                ? 'text-primary bg-primary/10 shadow-sm'
                : 'text-slate-600 hover:text-primary hover:bg-slate-100/70 dark:text-on-surface-variant dark:hover:text-primary dark:hover:bg-surface-container-highest/40'
            }`}
          >
            {t('nav.standards')}
          </button>

          <button 
            onClick={() => handleNavClick('reviews')}
            className={`font-label-caps text-[11px] 2xl:text-[12px] font-bold tracking-wider px-2.5 py-1.5 rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer ${
              activePage === 'reviews'
                ? 'text-primary bg-primary/10 shadow-sm'
                : 'text-slate-600 hover:text-primary hover:bg-slate-100/70 dark:text-on-surface-variant dark:hover:text-primary dark:hover:bg-surface-container-highest/40'
            }`}
          >
            {t('nav.reviews')}
          </button>

          <button 
            onClick={() => handleNavClick('home', 'fleet')}
            className="font-label-caps text-[11px] 2xl:text-[12px] font-bold tracking-wider px-2.5 py-1.5 rounded-lg text-slate-600 hover:text-primary hover:bg-slate-100/70 dark:text-on-surface-variant dark:hover:text-primary dark:hover:bg-surface-container-highest/40 transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            {t('nav.fleet')}
          </button>

          <button 
            onClick={() => handleNavClick('home', 'map')}
            className="font-label-caps text-[11px] 2xl:text-[12px] font-bold tracking-wider px-2.5 py-1.5 rounded-lg text-slate-600 hover:text-primary hover:bg-slate-100/70 dark:text-on-surface-variant dark:hover:text-primary dark:hover:bg-surface-container-highest/40 transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            {t('nav.contact')}
          </button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 relative" ref={settingsRef}>
          <button 
            onClick={() => handleNavClick('quote')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl font-label-caps text-[10.5px] sm:text-[11px] font-extrabold tracking-wider transition-all duration-300 shadow-sm cursor-pointer ${
              activePage === 'quote'
                ? 'bg-primary text-background shadow-[0_0_20px_rgba(56,189,248,0.5)]'
                : 'bg-primary/10 hover:bg-primary text-primary hover:text-background border border-primary/30 hover:shadow-[0_0_20px_rgba(56,189,248,0.4)]'
            }`}
          >
            <span className="material-symbols-outlined text-[15px] sm:text-[16px]">support_agent</span>
            <span className="hidden min-[480px]:inline">{t('nav.concierge')}</span>
          </button>

          <button 
            type="button"
            onClick={() => {
              setSettingsOpen(!settingsOpen);
              setMobileMenuOpen(false);
            }} 
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-all duration-300 shadow-sm border cursor-pointer group ${
              settingsOpen
                ? 'bg-primary text-background border-primary shadow-[0_0_15px_rgba(56,189,248,0.4)]'
                : 'bg-slate-100 hover:bg-slate-200/90 text-slate-700 border-slate-200 dark:bg-surface-container-highest/60 dark:hover:bg-surface-container-highest dark:border-outline-variant/30 dark:text-on-surface hover:border-primary/40'
            }`}
            aria-label={t('settings.title')}
            title={t('settings.title')}
          >
            <span className={`material-symbols-outlined text-[19px] sm:text-[20px] transition-transform duration-500 ${
              settingsOpen ? 'rotate-90 text-background' : 'text-amber-500 group-hover:rotate-45'
            }`}>
              settings
            </span>
          </button>

          <button
            onClick={() => {
              setMobileMenuOpen(!mobileMenuOpen);
              setSettingsOpen(false);
            }}
            className="xl:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 dark:bg-surface-container-highest/60 dark:hover:bg-surface-container-highest dark:border-outline-variant/30 dark:text-on-surface flex items-center justify-center transition-all cursor-pointer"
            aria-label="Toggle Mobile Menu"
          >
            <span className="material-symbols-outlined text-[20px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>

          {settingsOpen && (
            <div 
              dir={isRtl ? 'rtl' : 'ltr'}
              className="absolute top-12 right-0 rtl:right-auto rtl:left-0 z-50 w-[310px] sm:w-[350px] max-w-[calc(100vw-24px)] bg-white/95 dark:bg-[#0b0f19]/95 backdrop-blur-2xl rounded-3xl p-5 border border-slate-200 dark:border-primary/30 shadow-[0_20px_50px_rgba(0,0,0,0.25)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.8)] space-y-4 animate-fade-in"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-outline-variant/20">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px] text-amber-500">tune</span>
                  </div>
                  <div>
                    <h4 className="font-display-lg text-[14px] font-black text-slate-900 dark:text-on-surface leading-tight">
                      {t('settings.title')}
                    </h4>
                    <p className="font-label-caps text-[9px] text-slate-500 dark:text-on-surface-variant uppercase tracking-wider">
                      {t('settings.subtitle')}
                    </p>
                  </div>
                </div>

                <button 
                  onClick={() => setSettingsOpen(false)}
                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-surface-container-highest/60 dark:hover:bg-surface-container-highest text-slate-600 dark:text-on-surface flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </div>

              <div className="space-y-2">
                <span className="font-label-caps text-[10px] text-primary font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[14px] text-amber-500">translate</span>
                  <span>{t('settings.lang')}</span>
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { code: 'de', label: 'Deutsch', badge: 'DE' },
                    { code: 'en', label: 'English', badge: 'EN' },
                    { code: 'ar', label: 'العربية', badge: 'AR' }
                  ].map(lang => {
                    const isSelected = currentLang === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => handleSelectLanguage(lang.code)}
                        className={`py-2 px-2 rounded-xl text-center font-display-lg text-[12px] font-bold transition-all border flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                          isSelected
                            ? 'bg-primary text-background border-primary shadow-sm shadow-primary/30'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200 dark:bg-surface-container-highest/60 dark:hover:bg-surface-container-highest dark:border-outline-variant/30 dark:text-on-surface'
                        }`}
                      >
                        <span className="text-[11px]">{lang.label}</span>
                        <span className={`text-[9px] uppercase font-mono px-1 rounded ${
                          isSelected ? 'bg-background/20 text-background' : 'text-slate-400 dark:text-on-surface-variant'
                        }`}>
                          {lang.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-outline-variant/20">
                <span className="font-label-caps text-[10px] text-primary font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[14px] text-amber-500">palette</span>
                  <span>{t('settings.theme')}</span>
                </span>
                
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { if (!isDark) toggleTheme(); }}
                    className={`py-2 px-3 rounded-xl border flex items-center gap-2.5 transition-all cursor-pointer ${
                      isDark
                        ? 'bg-primary text-background border-primary shadow-sm'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200 dark:bg-surface-container-highest/60 dark:text-on-surface'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[18px] ${isDark ? 'text-background' : 'text-amber-500'}`}>dark_mode</span>
                    <span className="font-label-caps text-[11px] font-bold">{t('settings.theme.dark')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { if (isDark) toggleTheme(); }}
                    className={`py-2 px-3 rounded-xl border flex items-center gap-2.5 transition-all cursor-pointer ${
                      !isDark
                        ? 'bg-primary text-background border-primary shadow-sm'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200 dark:bg-surface-container-highest/60 dark:text-on-surface'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[18px] ${!isDark ? 'text-background' : 'text-amber-500'}`}>light_mode</span>
                    <span className="font-label-caps text-[11px] font-bold">{t('settings.theme.light')}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-outline-variant/20">
                <span className="font-label-caps text-[10px] text-primary font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[14px] text-amber-500">contact_support</span>
                  <span>{t('settings.contact')}</span>
                </span>

                <div className="flex flex-col gap-2">
                  <a
                    href="https://wa.me/491717070019"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 transition-all font-display-lg text-[11.5px] font-bold cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
                        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                        </svg>
                      </span>
                      <span>{t('settings.whatsapp')}</span>
                    </div>
                    <span className="material-symbols-outlined text-[16px] rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </a>

                  <a
                    href="tel:+491717070019"
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-surface-container-highest/60 dark:hover:bg-surface-container-highest border border-slate-200 dark:border-outline-variant/30 transition-all font-display-lg text-[11.5px] font-bold text-slate-800 dark:text-on-surface cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-amber-500">phone_in_talk</span>
                      <span>0171 7070019</span>
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-on-surface-variant font-mono">24/7</span>
                  </a>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-outline-variant/20 flex items-center justify-center text-[9px] text-slate-500 dark:text-on-surface-variant font-label-caps">
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px] text-amber-500">location_on</span>
                  <span>{t('settings.location')}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="xl:hidden pointer-events-auto max-w-[1440px] mx-auto mt-2 px-2.5 animate-fade-in">
          <div className="bg-white/95 dark:bg-[#0b0f19]/95 backdrop-blur-2xl rounded-2xl p-4 border border-slate-200 dark:border-primary/30 shadow-2xl space-y-3">
            
            <div className="space-y-1.5">
              <button 
                onClick={() => handleNavClick('home')}
                className={`w-full text-left rtl:text-right px-4 py-2.5 rounded-xl text-xs font-bold font-label-caps tracking-wider transition-all flex items-center justify-between cursor-pointer ${
                  activePage === 'home' 
                    ? 'bg-primary text-background' 
                    : 'text-slate-800 dark:text-on-surface hover:bg-slate-100 dark:hover:bg-surface-container-highest'
                }`}
              >
                <span>{t('nav.home')}</span>
                <span className="material-symbols-outlined text-[16px]">home</span>
              </button>

              <button 
                onClick={() => handleNavClick('standards')}
                className={`w-full text-left rtl:text-right px-4 py-2.5 rounded-xl text-xs font-bold font-label-caps tracking-wider transition-all flex items-center justify-between cursor-pointer ${
                  activePage === 'standards' 
                    ? 'bg-primary text-background' 
                    : 'text-slate-800 dark:text-on-surface hover:bg-slate-100 dark:hover:bg-surface-container-highest'
                }`}
              >
                <span>{t('nav.standards')}</span>
                <span className="material-symbols-outlined text-[16px] text-amber-500">verified</span>
              </button>

              <button 
                onClick={() => handleNavClick('reviews')}
                className={`w-full text-left rtl:text-right px-4 py-2.5 rounded-xl text-xs font-bold font-label-caps tracking-wider transition-all flex items-center justify-between cursor-pointer ${
                  activePage === 'reviews' 
                    ? 'bg-primary text-background' 
                    : 'text-slate-800 dark:text-on-surface hover:bg-slate-100 dark:hover:bg-surface-container-highest'
                }`}
              >
                <span>{t('nav.reviews')}</span>
                <span className="material-symbols-outlined text-[16px] text-amber-500">hotel_class</span>
              </button>

              <button 
                onClick={() => handleNavClick('quote')}
                className={`w-full text-left rtl:text-right px-4 py-2.5 rounded-xl text-xs font-bold font-label-caps tracking-wider transition-all flex items-center justify-between cursor-pointer ${
                  activePage === 'quote' 
                    ? 'bg-primary text-background' 
                    : 'text-slate-800 dark:text-on-surface hover:bg-slate-100 dark:hover:bg-surface-container-highest'
                }`}
              >
                <span>{t('nav.concierge')}</span>
                <span className="material-symbols-outlined text-[16px] text-amber-500">tune</span>
              </button>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-outline-variant/20 grid grid-cols-2 gap-2 text-xs">
              <button 
                onClick={() => handleNavClick('home', 'services')}
                className="py-2 px-3 rounded-lg bg-slate-100 dark:bg-surface-container-highest/40 text-slate-700 dark:text-on-surface-variant font-bold text-center hover:text-primary transition-colors cursor-pointer"
              >
                {t('nav.services')}
              </button>
              <button 
                onClick={() => handleNavClick('home', 'fleet')}
                className="py-2 px-3 rounded-lg bg-slate-100 dark:bg-surface-container-highest/40 text-slate-700 dark:text-on-surface-variant font-bold text-center hover:text-primary transition-colors cursor-pointer"
              >
                {t('nav.fleet')}
              </button>
              <button 
                onClick={() => handleNavClick('home', 'map')}
                className="py-2 px-3 rounded-lg bg-slate-100 dark:bg-surface-container-highest/40 text-slate-700 dark:text-on-surface-variant font-bold text-center hover:text-primary transition-colors cursor-pointer"
              >
                {t('nav.contact')}
              </button>
              <button 
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSettingsOpen(true);
                }}
                className="py-2 px-3 rounded-lg bg-slate-100 dark:bg-surface-container-highest/40 text-slate-700 dark:text-on-surface-variant font-bold text-center hover:text-primary transition-colors cursor-pointer flex items-center justify-center gap-1"
              >
                <span className="material-symbols-outlined text-[14px] text-amber-500">settings</span>
                <span>{t('settings.title')}</span>
              </button>
            </div>

            <div className="pt-2.5 border-t border-slate-200 dark:border-outline-variant/20 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {[
                  { code: 'de', label: 'DE' },
                  { code: 'en', label: 'EN' },
                  { code: 'ar', label: 'AR' }
                ].map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                      currentLang === lang.code
                        ? 'bg-primary text-background border-primary'
                        : 'bg-slate-100 dark:bg-surface-container-highest/60 text-slate-700 dark:text-on-surface border-slate-200 dark:border-outline-variant/30'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>

              <button
                onClick={toggleTheme}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 dark:bg-surface-container-highest/60 border border-slate-200 dark:border-outline-variant/30 text-slate-700 dark:text-on-surface text-[10px] font-bold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px] text-amber-500">
                  {isDark ? 'light_mode' : 'dark_mode'}
                </span>
                <span>{isDark ? t('settings.theme.light') : t('settings.theme.dark')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
