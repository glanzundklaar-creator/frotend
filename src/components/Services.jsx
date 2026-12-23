import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Services() {
  const { t } = useTranslation();
  const elsRef = useRef([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [stepAnim, setStepAnim] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.animationPlayState = 'running';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    elsRef.current.forEach(el => {
      if (el) {
        el.style.animationPlayState = 'paused';
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let timer;
    if (isModalOpen) {
      setStepAnim(0);
      timer = setTimeout(() => setStepAnim(1), 1000); // Draw line to 1, show 1
      timer = setTimeout(() => setStepAnim(2), 2500); // Draw line to 2, show 2
      timer = setTimeout(() => setStepAnim(3), 4000); // Draw line to 3, show 3
    } else {
      setStepAnim(0);
    }
    return () => clearTimeout(timer);
  }, [isModalOpen]);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
    <>
      <section id="services" className="w-full px-4 lg:px-16 py-16 relative z-10 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="group flex flex-col h-full frosted-glass-premium rounded-3xl overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2 border border-outline-variant/30 backdrop-blur-2xl">
              <div className="h-64 w-full relative overflow-hidden">
                <div className="absolute inset-0 bg-surface/40 z-10 transition-opacity duration-500 group-hover:opacity-20 mix-blend-multiply"></div>
                <img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" src="/assets/Executive_office_desk_with_laptop_20261021231600.jpg" alt="Büro- und Gewerbereinigung" />
              </div>
              <div className="p-8 flex flex-col flex-grow gap-6 relative">
                <div className="absolute top-0 right-8 w-16 h-16 -mt-8 bg-surface-container-highest rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 group-hover:rotate-0 transition-transform duration-500 z-20 border border-outline-variant/20">
                  <span className="material-symbols-outlined text-amber-500 text-[32px] font-light">apartment</span>
                </div>
                <div className="flex flex-col gap-2 mt-2">
                  <h3 className="font-headline-md text-[24px] text-on-surface group-hover:text-primary transition-colors duration-300">{t('srv.air.title')}</h3>
                  <p className="font-body-md text-on-surface-variant">{t('srv.air.desc')}</p>
                </div>
                <div className="mt-auto pt-6 flex flex-col gap-3">
                  <button onClick={openModal} className="mt-4 w-full py-4 text-center font-label-caps text-on-surface-variant border-t border-outline-variant/20 hover:text-primary transition-all duration-300 flex items-center justify-center gap-2 group/btn">
                    <span>{t('srv.air.btn')}</span>
                    <span className="material-symbols-outlined text-[16px] group-hover/btn:translate-y-[-4px] transition-transform">arrow_upward</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="group flex flex-col h-full frosted-glass-premium rounded-3xl overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2 border border-outline-variant/30 backdrop-blur-2xl">
              <div className="h-64 w-full relative overflow-hidden">
                <div className="absolute inset-0 bg-surface/40 z-10 transition-opacity duration-500 group-hover:opacity-20 mix-blend-multiply"></div>
                <img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" src="/assets/Architectural_window_squeegee_icon_20261021231605.jpg" alt="Glas- und Fassadenreinigung" />
              </div>
              <div className="p-8 flex flex-col flex-grow gap-6 relative">
                <div className="absolute top-0 right-8 w-16 h-16 -mt-8 bg-surface-container-highest rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 group-hover:rotate-0 transition-transform duration-500 z-20 border border-outline-variant/20">
                  <span className="material-symbols-outlined text-amber-500 text-[32px] font-light">window</span>
                </div>
                <div className="flex flex-col gap-2 mt-2">
                  <h3 className="font-headline-md text-[24px] text-on-surface group-hover:text-primary transition-colors duration-300">{t('srv.ocean.title')}</h3>
                  <p className="font-body-md text-on-surface-variant">{t('srv.ocean.desc')}</p>
                </div>
                <div className="mt-auto pt-6 flex flex-col gap-3">
                  <button onClick={openModal} className="mt-4 w-full py-4 text-center font-label-caps text-on-surface-variant border-t border-outline-variant/20 hover:text-primary transition-all duration-300 flex items-center justify-center gap-2 group/btn">
                    <span>{t('srv.ocean.btn')}</span>
                    <span className="material-symbols-outlined text-[16px] group-hover/btn:translate-y-[-4px] transition-transform">arrow_upward</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="group flex flex-col h-full frosted-glass-premium rounded-3xl overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2 border border-outline-variant/30 backdrop-blur-2xl">
              <div className="h-64 w-full relative overflow-hidden">
                <div className="absolute inset-0 bg-surface/40 z-10 transition-opacity duration-500 group-hover:opacity-20 mix-blend-multiply"></div>
                <img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" src="/assets/Steam_sanitation_wand_nozzle_20261021231558.jpg" alt="Grundreinigung und Hygiene" />
              </div>
              <div className="p-8 flex flex-col flex-grow gap-6 relative">
                <div className="absolute top-0 right-8 w-16 h-16 -mt-8 bg-surface-container-highest rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 group-hover:rotate-0 transition-transform duration-500 z-20 border border-outline-variant/20">
                  <span className="material-symbols-outlined text-amber-500 text-[32px] font-light">sanitizer</span>
                </div>
                <div className="flex flex-col gap-2 mt-2">
                  <h3 className="font-headline-md text-[24px] text-on-surface group-hover:text-primary transition-colors duration-300">{t('srv.land.title')}</h3>
                  <p className="font-body-md text-on-surface-variant">{t('srv.land.desc')}</p>
                </div>
                <div className="mt-auto pt-6 flex flex-col gap-3">
                  <button onClick={openModal} className="mt-4 w-full py-4 text-center font-label-caps text-on-surface-variant border-t border-outline-variant/20 hover:text-primary transition-all duration-300 flex items-center justify-center gap-2 group/btn">
                    <span>{t('srv.land.btn')}</span>
                    <span className="material-symbols-outlined text-[16px] group-hover/btn:translate-y-[-4px] transition-transform">arrow_upward</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div 
        className={`fixed bottom-0 left-0 w-full z-[100] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${isModalOpen ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="w-full bg-surface-container-highest/95 backdrop-blur-2xl border-t border-outline-variant/20 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] relative rounded-t-3xl pb-16 max-h-[90vh] overflow-y-auto">
          
          <div className="max-w-5xl mx-auto px-6 pt-10">
            <div className="flex justify-between items-start mb-16 pb-6 border-b border-outline-variant/10">
              <div className="flex items-center gap-4">
                <h3 className="font-display-lg text-[28px] text-on-surface tracking-wide">{t('modal.workflow.title')}</h3>
              </div>
              <button onClick={closeModal} className="w-12 h-12 rounded-full bg-background border border-outline-variant/30 flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary transition-all shadow-md">
                <span className="material-symbols-outlined">expand_more</span>
              </button>
            </div>
            
            <div className="relative pt-12 pb-12 w-full max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-start">
              
              <div className="absolute top-[88px] left-[5%] right-[5%] h-[2px] bg-outline-variant/20 hidden md:block rounded-full z-0"></div>
              
              <div 
                className="absolute top-[88px] left-[5%] h-[2px] bg-primary hidden md:block rounded-full z-10 transition-all duration-1000 ease-in-out shadow-[0_0_10px_rgba(212,175,55,0.5)]" 
                style={{ width: stepAnim >= 3 ? '90%' : stepAnim === 2 ? '45%' : stepAnim === 1 ? '5%' : '0%' }}
              ></div>

              <div className={`relative z-20 flex flex-col items-center w-full md:w-1/3 transition-all duration-500 delay-300 ${stepAnim >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-6 transition-all duration-500 shadow-xl ${stepAnim >= 1 ? 'bg-primary text-background scale-110 shadow-primary/20' : 'bg-surface border-2 border-outline-variant text-on-surface-variant scale-100'}`}>
                  {stepAnim >= 1 ? (
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                  ) : (
                    <span className="font-display-lg text-2xl">1</span>
                  )}
                </div>
                <h4 className="font-display-lg text-[22px] text-on-surface text-center px-4 mb-3">{t('modal.workflow.step1')}</h4>
                <p className={`font-body-md text-on-surface-variant text-center px-6 leading-relaxed transition-all duration-500 delay-500 ${stepAnim >= 1 ? 'opacity-100' : 'opacity-0'}`}>
                  {t('modal.workflow.desc1')}
                </p>
              </div>

              <div className={`relative z-20 flex flex-col items-center w-full md:w-1/3 mt-12 md:mt-0 transition-all duration-500 delay-300 ${stepAnim >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-6 transition-all duration-500 shadow-xl ${stepAnim >= 2 ? 'bg-primary text-background scale-110 shadow-primary/20' : 'bg-surface border-2 border-outline-variant text-on-surface-variant scale-100'}`}>
                  {stepAnim >= 2 ? (
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  ) : (
                    <span className="font-display-lg text-2xl">2</span>
                  )}
                </div>
                <h4 className="font-display-lg text-[22px] text-on-surface text-center px-4 mb-3">{t('modal.workflow.step2')}</h4>
                <p className={`font-body-md text-on-surface-variant text-center px-6 leading-relaxed transition-all duration-500 delay-500 ${stepAnim >= 2 ? 'opacity-100' : 'opacity-0'}`}>
                  {t('modal.workflow.desc2')}
                </p>
              </div>

              <div className={`relative z-20 flex flex-col items-center w-full md:w-1/3 mt-12 md:mt-0 transition-all duration-500 delay-300 ${stepAnim >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-6 transition-all duration-500 shadow-xl ${stepAnim >= 3 ? 'bg-primary text-background scale-110 shadow-primary/20' : 'bg-surface border-2 border-outline-variant text-on-surface-variant scale-100'}`}>
                  {stepAnim >= 3 ? (
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                    </svg>
                  ) : (
                    <span className="font-display-lg text-2xl">3</span>
                  )}
                </div>
                <h4 className="font-display-lg text-[22px] text-on-surface text-center px-4 mb-3">{t('modal.workflow.step3')}</h4>
                <p className={`font-body-md text-on-surface-variant text-center px-6 leading-relaxed transition-all duration-500 delay-500 ${stepAnim >= 3 ? 'opacity-100' : 'opacity-0'}`}>
                  {t('modal.workflow.desc3')}
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>
      
      <div 
        className={`fixed inset-0 bg-background/80 z-[90] backdrop-blur-sm transition-opacity duration-500 ${isModalOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={closeModal}
      ></div>
    </>
  );
}
