import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

export default function Fleet() {
  const { t } = useTranslation();
  const elsRef = useRef([]);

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

  return (
    <section id="fleet" className="w-full px-4 lg:px-16 py-16 relative z-10 bg-background overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        <div className="text-center">
          <h2 className="font-display-lg text-[36px] text-on-surface">{t('fleet.title')}</h2>
          <p className="font-body-lg text-on-surface-variant mt-2 max-w-2xl mx-auto">{t('fleet.desc')}</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl transition-all duration-500">
            <video className="w-full h-auto object-cover aspect-video" autoPlay loop muted playsInline>
              <source src="/video1.mp4" type="video/mp4" />
            </video>
            <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
              <div className="bg-background/85 backdrop-blur-md px-4 py-2 rounded-xl border border-primary/30 shadow-2xl flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                <span className="material-symbols-outlined text-amber-500 text-[20px]">auto_awesome</span>
                <span className="font-display-lg text-[14px] font-bold text-on-surface tracking-wider">
                  GLANZ <span className="text-primary">& KLAR</span>
                </span>
                <span className="text-[10px] uppercase font-bold text-primary/80 bg-primary/10 px-2 py-0.5 rounded border border-primary/20">{t('fleet.badge.live')}</span>
              </div>
            </div>
          </div>
          
          <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl transition-all duration-500">
            <video className="w-full h-auto object-cover aspect-video" autoPlay loop muted playsInline>
              <source src="/video2.mp4" type="video/mp4" />
            </video>
            <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
              <div className="bg-background/85 backdrop-blur-md px-4 py-2 rounded-xl border border-primary/30 shadow-2xl flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                <span className="material-symbols-outlined text-amber-500 text-[20px]">sanitizer</span>
                <span className="font-display-lg text-[14px] font-bold text-on-surface tracking-wider">
                  GLANZ <span className="text-primary">& KLAR</span>
                </span>
                <span className="text-[10px] uppercase font-bold text-primary/80 bg-primary/10 px-2 py-0.5 rounded border border-primary/20">{t('fleet.badge.hygiene')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative w-full lg:w-2/3 mx-auto rounded-2xl overflow-hidden shadow-2xl transition-all duration-500">
          <video className="w-full h-auto object-cover aspect-video" autoPlay loop muted playsInline>
            <source src="/video3.mp4" type="video/mp4" />
          </video>
          <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
            <div className="bg-background/85 backdrop-blur-md px-4 py-2 rounded-xl border border-primary/30 shadow-2xl flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
              <span className="material-symbols-outlined text-amber-500 text-[20px]">cleaning_services</span>
              <span className="font-display-lg text-[14px] font-bold text-on-surface tracking-wider">
                GLANZ <span className="text-primary">& KLAR</span>
              </span>
              <span className="text-[10px] uppercase font-bold text-primary/80 bg-primary/10 px-2 py-0.5 rounded border border-primary/20">{t('fleet.badge.premium')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
