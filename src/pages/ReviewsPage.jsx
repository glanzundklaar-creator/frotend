import React from 'react';
import { useTranslation } from 'react-i18next';
import ReviewsRatings from '../components/ReviewsRatings';

export default function ReviewsPage({ initialCrew, onNavigateHome }) {
  const { t } = useTranslation();

  return (
    <div className="w-full min-h-screen py-10 px-4 sm:px-6 lg:px-12 animate-fade-in max-w-7xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-6 border-b border-outline-variant/20 pb-6">
        <div>
          <nav className="flex items-center gap-2 text-xs text-on-surface-variant font-label-caps tracking-wider uppercase mb-2">
            <button 
              onClick={onNavigateHome}
              className="hover:text-primary transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px] text-amber-500">home</span>
              <span>{t('common.home')}</span>
            </button>
            <span className="opacity-50">/</span>
            <span className="text-primary font-bold">{t('page.reviews.breadcrumb')}</span>
          </nav>

          <h1 className="font-display-lg text-3xl sm:text-4xl font-black text-on-surface tracking-tight flex items-center gap-3">
            <span className="material-symbols-outlined text-amber-500 text-[34px]">hotel_class</span>
            <span>{t('page.reviews.title')}</span>
          </h1>
          <p className="font-body-md text-sm text-on-surface-variant mt-1.5 max-w-2xl">
            {t('page.reviews.desc')}
          </p>
        </div>

        <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/30 px-5 py-2.5 rounded-2xl shadow-sm shrink-0">
          <span className="material-symbols-outlined text-amber-500 text-[30px]">verified</span>
          <div>
            <div className="text-xl font-black text-amber-500 font-mono">{t('reviews.aggregate.score')} / 5.0</div>
            <div className="text-[10px] text-on-surface-variant font-label-caps tracking-wider uppercase font-bold">
              {t('page.reviews.satisfaction')}
            </div>
          </div>
        </div>
      </div>

      <ReviewsRatings initialCrew={initialCrew} />

      <div className="pt-8 text-center border-t border-outline-variant/20">
        <button
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-surface-container-highest hover:bg-primary/20 text-on-surface hover:text-primary border border-outline-variant/30 font-label-caps text-xs font-bold tracking-wider transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px] rtl:rotate-180">arrow_back</span>
          <span>{t('common.backHome')}</span>
        </button>
      </div>
    </div>
  );
}
