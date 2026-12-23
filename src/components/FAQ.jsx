import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import JobForm from './JobForm';

export default function FAQ() {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState(null);
  const [isJobFormOpen, setIsJobFormOpen] = useState(false);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqs = [
    { q: 'faq.q1', a: 'faq.a1', isJob: true },
    { q: 'faq.q2', a: 'faq.a2', isJob: false },
    { q: 'faq.q3', a: 'faq.a3', isJob: false }
  ];

  return (
    <>
      <section id="faq" className="w-full px-4 lg:px-16 py-16 relative z-10 bg-background mt-12 mb-12">
        <div className="max-w-4xl mx-auto flex flex-col gap-12 relative z-10">
          <div className="text-center">
            <span className="material-symbols-outlined text-amber-500 text-[48px] mb-4">support_agent</span>
            <h2 className="font-display-lg text-[36px] text-on-surface tracking-wide">{t('faq.title')}</h2>
            <p className="font-body-lg text-on-surface-variant mt-2 opacity-80">{t('faq.subtitle')}</p>
          </div>
          
          <div className="flex flex-col gap-4">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div 
                  key={index}
                  className={`bg-surface-container-low rounded-3xl p-6 cursor-pointer border-l-4 rtl:border-l-0 rtl:border-r-4 transition-all duration-300 ${isOpen ? 'border-primary shadow-lg shadow-primary/5 bg-surface-container' : 'border-transparent hover:border-primary/50'}`}
                  onClick={() => toggleFaq(index)}
                >
                  <div className="flex justify-between items-center">
                    <h4 className="font-headline-md text-[20px] text-on-surface font-semibold px-2">{t(faq.q)}</h4>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 ${isOpen ? 'bg-primary text-background' : 'bg-surface-container-highest text-on-surface-variant'}`}>
                      <span 
                        className="material-symbols-outlined transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                      >
                        keyboard_arrow_down
                      </span>
                    </div>
                  </div>
                  <div 
                    className="faq-content overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{ 
                      maxHeight: isOpen ? (faq.isJob ? '400px' : '300px') : '0',
                      opacity: isOpen ? 1 : 0,
                      transform: isOpen ? 'translateY(0)' : 'translateY(10px)'
                    }}
                  >
                    <div className="pt-4 mt-4 border-t border-outline-variant/10">
                      <p className="font-body-md text-on-surface-variant leading-relaxed px-2 text-lg">
                        {t(faq.a)}
                      </p>
                      {faq.isJob && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsJobFormOpen(true);
                          }}
                          className="mt-6 mx-2 inline-flex items-center gap-2 bg-primary text-background px-6 py-3 rounded-full font-label-caps text-[14px] hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 cursor-pointer"
                        >
                          <span className="material-symbols-outlined">work</span>
                          {t('faq.apply')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <JobForm isOpen={isJobFormOpen} onClose={() => setIsJobFormOpen(false)} />
    </>
  );
}
