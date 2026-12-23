import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppFloating from './components/WhatsAppFloating';
import ChatHelp from './components/ChatHelp';
import HomePage from './pages/HomePage';
import ReviewsPage from './pages/ReviewsPage';
import QuotePage from './pages/QuotePage';
import StandardsPage from './pages/StandardsPage';
import { ImprintPage, OfferPage, PrivacyPage, WithdrawPage } from './pages/CustomerPages';

function App() {
  const { i18n } = useTranslation();
  const [isDark, setIsDark] = useState(true);
  const [currentLang, setCurrentLang] = useState('de');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [selectedCrew, setSelectedCrew] = useState('');

  const [activePage, setActivePage] = useState('home');

  const [plain, setPlain] = useState(null);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash || '';
      if (hash.startsWith('#/admin') || window.location.pathname.startsWith('/admin')) {
        window.location.replace('/verwaltung.html');
        return;
      }
      const [page, token, step] = hash.replace(/^#\/?/, '').split('/');
      const isPlain = ['angebot', 'widerruf', 'impressum', 'datenschutz'].includes(page);
      setPlain(isPlain ? { page, token, step } : null);
      if (isPlain) window.scrollTo(0, 0);
      else if (hash.startsWith('#/standards')) setActivePage('standards');
      else if (hash.startsWith('#/reviews')) setActivePage('reviews');
      else if (hash.startsWith('#/quote') || hash.startsWith('#/concierge') || hash.startsWith('#concierge')) setActivePage('quote');
      else setActivePage('home');
    };
    window.addEventListener('hashchange', handleHash);
    handleHash();
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const handleNavigate = (page, sectionId = null) => {
    if (page === 'home') {
      setActivePage('home');
      if (sectionId) {
        window.location.hash = `#${sectionId}`;
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        window.location.hash = '#/';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      setActivePage(page);
      window.location.hash = `#/${page}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  useEffect(() => {
    const htmlEl = document.documentElement;
    if (isDark) {
      htmlEl.classList.add('dark');
    } else {
      htmlEl.classList.remove('dark');
    }
  }, [isDark]);

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    setCurrentLang(lang);
  };

  useEffect(() => {
    const htmlEl = document.documentElement;
    htmlEl.lang = currentLang;
    if (currentLang === 'ar') {
      htmlEl.dir = 'rtl';
    } else {
      htmlEl.dir = 'ltr';
    }
  }, [currentLang]);

  const handleMouseMove = useCallback((e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

  if (plain) {
    if (plain.page === 'angebot') return <OfferPage key={plain.token + plain.step} token={plain.token} page={plain.step} />;
    if (plain.page === 'widerruf') return <WithdrawPage />;
    return plain.page === 'impressum' ? <ImprintPage /> : <PrivacyPage />;
  }

  return (
    <>
      <div 
        className="hidden md:block pointer-events-none fixed z-0 transition-transform duration-100 ease-out rounded-full blur-[120px]"
        style={{
          width: '450px',
          height: '450px',
          background: isDark 
            ? 'radial-gradient(circle, rgba(255, 255, 255, 0.12) 0%, rgba(203, 213, 225, 0.04) 40%, transparent 70%)' 
            : 'radial-gradient(circle, rgba(15, 23, 42, 0.05) 0%, rgba(15, 23, 42, 0.015) 40%, transparent 70%)',
          left: 0,
          top: 0,
          transform: `translate(${mousePos.x - 225}px, ${mousePos.y - 225}px)`
        }}
      ></div>

        <>
          <Navbar 
            isDark={isDark} 
            toggleTheme={toggleTheme} 
            changeLanguage={changeLanguage} 
            currentLang={currentLang} 
            activePage={activePage}
            onNavigate={handleNavigate}
          />

          <main className="w-full pt-20 bg-background relative z-10 min-h-screen">
            {activePage === 'home' && (
              <HomePage 
                onNavigateStandards={() => handleNavigate('standards')}
                onNavigateQuote={() => handleNavigate('quote')}
              />
            )}

            {activePage === 'standards' && (
              <StandardsPage 
                onNavigateQuote={() => handleNavigate('quote')}
                onNavigateHome={() => handleNavigate('home')}
              />
            )}

            {activePage === 'reviews' && (
              <ReviewsPage 
                initialCrew={selectedCrew}
                onNavigateHome={() => handleNavigate('home')}
              />
            )}

            {activePage === 'quote' && (
              <QuotePage 
                onNavigateHome={() => handleNavigate('home')}
              />
            )}
          </main>

          <Footer />
          <WhatsAppFloating />
          <ChatHelp />
        </>
    </>
  );
}

export default App;
