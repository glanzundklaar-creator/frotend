import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';

export default function ReviewsRatings({ initialCrew = '' }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const [reviewsData, setReviewsData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('highest');

  const [authorName, setAuthorName] = useState('');
  const [authorLocation, setAuthorLocation] = useState('Bautzen');
  const [selectedCrew, setSelectedCrew] = useState(initialCrew || 'Reinigungsteam Bautzen');
  const [overallScore, setOverallScore] = useState(5);
  const [hoverScore, setHoverScore] = useState(0);

  const [workerScore, setWorkerScore] = useState(5);
  const [serviceScore, setServiceScore] = useState(5);
  const [productScore, setProductScore] = useState(5);

  const [reviewComment, setReviewComment] = useState('');
  const [attachedFileName, setAttachedFileName] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  const [hasUpvoted, setHasUpvoted] = useState({});

  const mapServerReview = (rev) => {
    const commentText =
      lang === 'ar'
        ? rev.commentAr || rev.commentDe || rev.commentEn || ''
        : lang === 'en'
        ? rev.commentEn || rev.commentDe || rev.commentAr || ''
        : rev.commentDe || rev.commentEn || rev.commentAr || '';

    const name = rev.author || 'Kunde';
    const initials = name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    return {
      id: rev.id || rev._id,
      category: 'crew services products',
      initials: initials || 'GK',
      name,
      location: rev.location || 'Bautzen',
      time: rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('de-DE') : 'Neu',
      rating: Number(rev.rating) || 5,
      workerScore: Number(rev.workerScore) || 5,
      serviceScore: Number(rev.serviceScore) || 5,
      productScore: Number(rev.productScore) || 5,
      crew: rev.crew || '',
      service: rev.service || t('form.service.opt1'),
      text: commentText,
      managementReply: rev.managementReply || null,
      helpfulCount: Number(rev.helpfulCount) || 0,
      verifiedType: t('reviews.card1.verified')
    };
  };

  useEffect(() => {
    let active = true;
    const loadReviews = async () => {
      try {
        const list = await api.getReviews(false);
        if (active && Array.isArray(list)) {
          setReviewsData(list.map(mapServerReview));
        }
      } catch {
        if (active) setReviewsData([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadReviews();
    return () => {
      active = false;
    };
  }, [lang]);

  const handleUpvote = async (id) => {
    if (hasUpvoted[id]) return;
    setHasUpvoted((prev) => ({ ...prev, [id]: true }));
    setReviewsData((prev) =>
      prev.map((r) => (r.id === id ? { ...r, helpfulCount: r.helpfulCount + 1 } : r))
    );
    try {
      await api.upvoteReview(id);
    } catch {
    }
  };

  const ratingDescriptions = {
    1: t('reviews.desc.1'),
    2: t('reviews.desc.2'),
    3: t('reviews.desc.3'),
    4: t('reviews.desc.4'),
    5: t('reviews.desc.5')
  };

  const totalCount = reviewsData.length;
  const avgScore =
    totalCount > 0
      ? (reviewsData.reduce((acc, r) => acc + r.rating, 0) / totalCount).toFixed(1)
      : '0.0';
  const satisfactionPct = totalCount > 0 ? Math.round((Number(avgScore) / 5) * 100) : 0;

  const workerAvg =
    totalCount > 0
      ? (reviewsData.reduce((acc, r) => acc + r.workerScore, 0) / totalCount).toFixed(1)
      : '0.0';
  const serviceAvg =
    totalCount > 0
      ? (reviewsData.reduce((acc, r) => acc + r.serviceScore, 0) / totalCount).toFixed(1)
      : '0.0';
  const productAvg =
    totalCount > 0
      ? (reviewsData.reduce((acc, r) => acc + r.productScore, 0) / totalCount).toFixed(1)
      : '0.0';

  const filteredReviews = reviewsData
    .filter((rev) => {
      const matchesFilter = activeFilter === 'all' || rev.category.includes(activeFilter);
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        q === '' ||
        rev.name.toLowerCase().includes(q) ||
        rev.text.toLowerCase().includes(q) ||
        rev.crew.toLowerCase().includes(q) ||
        rev.location.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    })
    .sort((a, b) => (sortBy === 'highest' ? b.rating - a.rating : 0));

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmitting(true);

    const payload = {
      author: authorName.trim() || 'Verifizierter Kunde',
      location: authorLocation.trim() || 'Bautzen',
      rating: overallScore,
      workerScore,
      serviceScore,
      productScore,
      service: t('form.service.opt1'),
      crew: selectedCrew,
      commentDe: reviewComment,
      commentEn: reviewComment,
      commentAr: reviewComment
    };

    setSubmitError(false);
    try {
      await api.submitReview(payload);
      setIsSubmitted(true);
    } catch {
      setSubmitError(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setIsSubmitted(false);
    setAuthorName('');
    setReviewComment('');
    setOverallScore(5);
    setAttachedFileName('');
  };

  return (
    <section id="reviews" className="w-full px-4 lg:px-16 py-24 relative z-10 bg-background border-t border-outline-variant/10">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">

        <div className="relative w-full">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4">
            <div>
              <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-[11px] font-bold uppercase tracking-widest mb-3">
                <span className="material-symbols-outlined text-[16px] text-amber-500">verified_user</span>
                <span>{t('reviews.badge')}</span>
                <span className="text-outline-variant">•</span>
                <span className="text-on-surface font-semibold">Standort Bautzen • Sachsen</span>
              </div>
              <h2 className="font-display-lg text-[32px] sm:text-[42px] text-on-surface font-extrabold tracking-tight">
                {t('reviews.title')}
              </h2>
              <p className="font-body-lg text-on-surface-variant max-w-2xl mt-2">
                {t('reviews.subtitle')}
              </p>
            </div>

            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high/80 backdrop-blur-md border border-outline-variant/30 text-on-surface font-label-sm text-[12px] font-bold shadow-sm self-start md:self-end">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
              <span className="text-red-500">{t('reviews.liveStreamBadge')}</span>
            </div>
          </div>

          <div className="w-full bg-surface-container-low rounded-3xl p-6 sm:p-8 border border-outline-variant/20 shadow-xl relative overflow-hidden backdrop-blur-xl mb-6">
            <div className="absolute right-0 top-0 w-96 h-full bg-gradient-to-l from-primary/10 to-transparent pointer-events-none"></div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">

              <div className="md:col-span-4 flex items-center gap-6 md:pr-8 rtl:md:pr-0 rtl:md:pl-8 border-b md:border-b-0 md:border-r rtl:md:border-r-0 rtl:md:border-l border-outline-variant/20 pb-6 md:pb-0">
                <div className="flex flex-col items-start">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display-lg text-[48px] sm:text-[54px] font-black text-on-surface tracking-tight">
                      {avgScore}
                    </span>
                    <span className="font-headline-md text-[24px] font-bold text-on-surface-variant">
                      {t('reviews.aggregate.max')}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 my-1 text-amber-500">
                    {[1, 2, 3, 4, 5].map((st) => (
                      <span
                        key={st}
                        className="material-symbols-outlined text-[24px]"
                        style={{ fontVariationSettings: st <= Math.round(Number(avgScore)) ? "'FILL' 1" : "'FILL' 0" }}
                      >
                        star
                      </span>
                    ))}
                  </div>

                  <span className="font-label-sm text-[12px] text-on-surface-variant mt-1">
                    {t('reviews.basedOnPrefix')}{' '}
                    <strong className="text-red-500 font-extrabold text-[14px]">{totalCount}</strong>{' '}
                    {t('reviews.basedOnSuffix')}
                  </span>
                </div>

                <div className="relative w-20 h-20 shrink-0 hidden sm:block">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-surface-container-highest"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.2"
                    />
                    <path
                      className="text-primary transition-all duration-1000 ease-out"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#38bdf8"
                      strokeDasharray={`${satisfactionPct}, 100`}
                      strokeLinecap="round"
                      strokeWidth="3.2"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-display-lg text-[13px] font-black text-red-500">
                    {satisfactionPct}%
                  </div>
                </div>
              </div>

              <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-surface-container-highest/60 border border-outline-variant/30 flex flex-col justify-between shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="material-symbols-outlined text-[20px] text-amber-500">badge</span>
                    <span className="font-display-lg text-[13px] font-black text-red-500">{workerAvg} / 5.0</span>
                  </div>
                  <div>
                    <p className="font-display-lg text-[13px] font-bold text-on-surface">{t('reviews.metric1.title')}</p>
                    <p className="font-body-sm text-[11px] text-on-surface-variant">{t('reviews.metric1.sub')}</p>
                  </div>
                  <div className="w-full bg-surface-container h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{ width: `${(Number(workerAvg) / 5) * 100}%` }}></div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-surface-container-highest/60 border border-outline-variant/30 flex flex-col justify-between shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="material-symbols-outlined text-[20px] text-amber-500">sanitizer</span>
                    <span className="font-display-lg text-[13px] font-black text-red-500">{serviceAvg} / 5.0</span>
                  </div>
                  <div>
                    <p className="font-display-lg text-[13px] font-bold text-on-surface">{t('reviews.metric2.title')}</p>
                    <p className="font-body-sm text-[11px] text-on-surface-variant">{t('reviews.metric2.sub')}</p>
                  </div>
                  <div className="w-full bg-surface-container h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{ width: `${(Number(serviceAvg) / 5) * 100}%` }}></div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-surface-container-highest/60 border border-outline-variant/30 flex flex-col justify-between shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="material-symbols-outlined text-[20px] text-amber-500">eco</span>
                    <span className="font-display-lg text-[13px] font-black text-red-500">{productAvg} / 5.0</span>
                  </div>
                  <div>
                    <p className="font-display-lg text-[13px] font-bold text-on-surface">{t('reviews.metric3.title')}</p>
                    <p className="font-body-sm text-[11px] text-on-surface-variant">{t('reviews.metric3.sub')}</p>
                  </div>
                  <div className="w-full bg-surface-container h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{ width: `${(Number(productAvg) / 5) * 100}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full bg-surface-container-low/90 backdrop-blur-xl rounded-2xl p-3 border border-outline-variant/20 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className={`px-4 py-2 rounded-xl font-label-caps text-[11px] font-bold tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  activeFilter === 'all' ? 'bg-primary text-background shadow-md' : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-highest'
                }`}
              >
                {t('reviews.tab.all')} (<span className="text-red-500 font-black">{totalCount}</span>)
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter('crew')}
                className={`px-4 py-2 rounded-xl font-label-caps text-[11px] font-bold tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  activeFilter === 'crew' ? 'bg-primary text-background shadow-md' : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-highest'
                }`}
              >
                {t('reviews.tab.crew')}
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter('services')}
                className={`px-4 py-2 rounded-xl font-label-caps text-[11px] font-bold tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  activeFilter === 'services' ? 'bg-primary text-background shadow-md' : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-highest'
                }`}
              >
                {t('reviews.tab.services')}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1 sm:w-60">
                <span className="material-symbols-outlined absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2 text-[18px] text-amber-500">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('reviews.searchPlaceholder')}
                  className="w-full pl-9 pr-3 rtl:pl-3 rtl:pr-9 py-2 text-[12px] bg-surface-container-highest/60 text-on-surface placeholder:text-on-surface-variant/50 rounded-xl border border-outline-variant/30 focus:outline-none focus:border-primary transition-all"
                />
              </div>

              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none pl-4 pr-8 py-2 rounded-xl bg-surface-container-highest/60 text-on-surface font-label-caps text-[11px] font-bold border border-outline-variant/30 focus:outline-none cursor-pointer"
                >
                  <option value="highest">{t('reviews.sortHighest')}</option>
                  <option value="recent">{t('reviews.sortRecent')}</option>
                </select>
                <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[16px]">
                  expand_more
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            <div className="lg:col-span-8 flex flex-col gap-6">
              {loading ? (
                <div className="bg-surface-container-low rounded-3xl p-12 text-center border border-outline-variant/20">
                  <p className="font-display-lg text-[16px] text-on-surface-variant font-bold">...</p>
                </div>
              ) : filteredReviews.length === 0 ? (
                <div className="bg-surface-container-low rounded-3xl p-12 text-center border border-outline-variant/20 space-y-2">
                  <span className="material-symbols-outlined text-[42px] text-amber-500">rate_review</span>
                  <p className="font-display-lg text-[16px] text-on-surface font-bold">
                    {lang === 'ar'
                      ? 'لا توجد تقييمات منشورة بعد — كن أول من يشارك تجربته معنا!'
                      : lang === 'en'
                      ? 'No published reviews yet — be the first to share your experience!'
                      : 'Noch keine Bewertungen vorhanden — teilen Sie gerne Ihre erste Erfahrung mit uns!'}
                  </p>
                </div>
              ) : (
                filteredReviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="group frosted-glass-premium p-6 sm:p-7 rounded-3xl border border-outline-variant/30 shadow-lg hover:shadow-2xl transition-all duration-300 relative overflow-hidden backdrop-blur-2xl"
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-11 h-11 rounded-2xl bg-surface-container-highest border border-outline-variant/30 flex items-center justify-center font-display-lg text-[15px] font-bold text-primary shadow-sm">
                            {rev.initials}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-display-lg text-[16px] text-on-surface font-bold">{rev.name}</h4>
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-highest text-primary font-label-caps text-[10px] font-bold border border-outline-variant/20">
                                <span className="material-symbols-outlined text-[13px] text-amber-500">verified</span>
                                {rev.location}
                              </span>
                            </div>
                            <span className="font-body-sm text-[11px] text-on-surface-variant">{rev.time}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 text-amber-500">
                          {[1, 2, 3, 4, 5].map((st) => (
                            <span
                              key={st}
                              className="material-symbols-outlined text-[18px]"
                              style={{ fontVariationSettings: st <= rev.rating ? "'FILL' 1" : "'FILL' 0" }}
                            >
                              star
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {rev.crew && (
                          <span className="px-3 py-1 rounded-full bg-surface-container-highest/80 text-on-surface font-label-caps text-[11px] font-semibold border border-outline-variant/30 flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[14px] text-amber-500">badge</span>
                            <span>{rev.crew}</span>
                          </span>
                        )}
                        {rev.service && (
                          <span className="px-3 py-1 rounded-full bg-surface-container-highest/80 text-on-surface font-label-caps text-[11px] font-semibold border border-outline-variant/30 flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[14px] text-amber-500">apartment</span>
                            <span>{rev.service}</span>
                          </span>
                        )}
                      </div>

                      <p className="font-body-md text-[14px] text-on-surface leading-relaxed mt-1">{rev.text}</p>

                      {rev.managementReply && (
                        <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary/20 text-xs text-on-surface">
                          <strong className="text-primary block mb-1">Glanz & Klar Bautzen:</strong>
                          {rev.managementReply}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20 mt-1">
                        <button
                          type="button"
                          onClick={() => handleUpvote(rev.id)}
                          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-label-caps text-[11px] font-bold transition-all active:scale-95 border cursor-pointer ${
                            hasUpvoted[rev.id]
                              ? 'bg-primary text-background border-primary'
                              : 'bg-surface-container-highest hover:bg-primary/20 text-on-surface border-outline-variant/30'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px] text-amber-500">thumb_up</span>
                          <span>
                            {t('reviews.btn.helpful')} (<strong className="text-red-500">{rev.helpfulCount}</strong>)
                          </span>
                        </button>

                        <div className="flex items-center gap-1 text-[11px] font-bold text-on-surface-variant">
                          <span className="material-symbols-outlined text-[14px] text-amber-500">lock</span>
                          <span>{rev.verifiedType}</span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>

            <aside className="lg:col-span-4 sticky top-28 z-20">
              <div className="frosted-glass-premium rounded-3xl p-6 sm:p-7 border border-outline-variant/30 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
                <div className="absolute -top-12 -right-12 w-44 h-44 bg-primary/10 rounded-full blur-2xl pointer-events-none"></div>

                <div className="flex flex-col gap-1 mb-5 relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping"></span>
                    <span className="font-label-caps text-[10px] text-primary font-bold uppercase tracking-widest">
                      {t('reviews.form.badge')}
                    </span>
                  </div>
                  <h3 className="font-display-lg text-[22px] text-on-surface font-extrabold tracking-tight">
                    {t('reviews.form.title')}
                  </h3>
                  <p className="font-body-sm text-[12px] text-on-surface-variant leading-relaxed">
                    {t('reviews.form.subtitle')}
                  </p>
                </div>

                {isSubmitted ? (
                  <div className="py-8 flex flex-col items-center justify-center text-center animate-fade-in">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 flex items-center justify-center mb-4 shadow-lg">
                      <span className="material-symbols-outlined text-[34px]">verified</span>
                    </div>
                    <h4 className="font-display-lg text-[18px] text-on-surface font-bold mb-2">{t('reviews.success.title')}</h4>
                    <p className="font-body-sm text-[12px] text-on-surface-variant max-w-xs mb-6">{t('reviews.success.desc')}</p>
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="px-5 py-2.5 rounded-xl bg-surface-container-highest hover:bg-primary hover:text-background text-on-surface font-label-caps text-[11px] font-bold border border-outline-variant/30 transition-all shadow-sm cursor-pointer"
                    >
                      {t('reviews.success.btn')}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitReview} className="flex flex-col gap-4 relative z-10">
                    {submitError && (
                      <p role="alert" className="text-red-500 text-[13px] font-bold">
                        {lang === 'ar' ? 'ما انبعت التقييم. جرّب مرة ثانية.' : lang === 'en' ? 'Your review could not be sent. Please try again.' : 'Ihre Bewertung konnte nicht gesendet werden. Bitte versuchen Sie es erneut.'}
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="flex flex-col gap-1">
                        <label className="font-label-caps text-[10px] text-on-surface font-bold">
                          {lang === 'ar' ? 'الاسم' : lang === 'en' ? 'Your Name' : 'Ihr Name'} *
                        </label>
                        <input
                          type="text"
                          required
                          value={authorName}
                          onChange={(e) => setAuthorName(e.target.value)}
                          placeholder={lang === 'ar' ? 'الاسم' : 'Name'}
                          className="w-full px-3 py-2 rounded-xl bg-surface-container-highest/60 text-on-surface text-[12px] border border-outline-variant/30 focus:outline-none focus:border-primary"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="font-label-caps text-[10px] text-on-surface font-bold">
                          {lang === 'ar' ? 'المدينة' : lang === 'en' ? 'City' : 'Stadt'}
                        </label>
                        <input
                          type="text"
                          value={authorLocation}
                          onChange={(e) => setAuthorLocation(e.target.value)}
                          placeholder="Bautzen"
                          className="w-full px-3 py-2 rounded-xl bg-surface-container-highest/60 text-on-surface text-[12px] border border-outline-variant/30 focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 p-3.5 rounded-2xl bg-surface-container-highest/50 border border-outline-variant/30">
                      <div className="flex items-center justify-between">
                        <span className="font-label-caps text-[11px] text-on-surface font-bold">{t('reviews.form.scoreLabel')}</span>
                        <span className="font-label-caps text-[10px] text-primary font-bold">
                          {ratingDescriptions[hoverScore || overallScore]}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 cursor-pointer py-1 text-amber-500">
                        {[1, 2, 3, 4, 5].map((st) => {
                          const isActive = st <= (hoverScore || overallScore);
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setOverallScore(st)}
                              onMouseEnter={() => setHoverScore(st)}
                              onMouseLeave={() => setHoverScore(0)}
                              className="focus:outline-none transition-transform hover:scale-125 active:scale-110 cursor-pointer"
                            >
                              <span
                                className="material-symbols-outlined text-[30px]"
                                style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                              >
                                star
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 p-3 rounded-2xl bg-surface-container-highest/30 border border-outline-variant/20">
                      <span className="font-label-caps text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                        {t('reviews.subRatingTitle')}
                      </span>

                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-on-surface font-medium">{t('reviews.sub.crew')}</span>
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {[1, 2, 3, 4, 5].map((st) => (
                            <button key={st} type="button" onClick={() => setWorkerScore(st)} className="cursor-pointer">
                              <span
                                className="material-symbols-outlined text-[16px]"
                                style={{ fontVariationSettings: st <= workerScore ? "'FILL' 1" : "'FILL' 0" }}
                              >
                                star
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-on-surface font-medium">{t('reviews.sub.service')}</span>
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {[1, 2, 3, 4, 5].map((st) => (
                            <button key={st} type="button" onClick={() => setServiceScore(st)} className="cursor-pointer">
                              <span
                                className="material-symbols-outlined text-[16px]"
                                style={{ fontVariationSettings: st <= serviceScore ? "'FILL' 1" : "'FILL' 0" }}
                              >
                                star
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-on-surface font-medium">{t('reviews.sub.product')}</span>
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {[1, 2, 3, 4, 5].map((st) => (
                            <button key={st} type="button" onClick={() => setProductScore(st)} className="cursor-pointer">
                              <span
                                className="material-symbols-outlined text-[16px]"
                                style={{ fontVariationSettings: st <= productScore ? "'FILL' 1" : "'FILL' 0" }}
                              >
                                star
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-label-caps text-[11px] text-on-surface font-bold">{t('reviews.form.commentLabel')}</label>
                      <textarea
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        required
                        rows="3"
                        placeholder={t('reviews.form.commentPlaceholder')}
                        className="w-full p-3 rounded-xl bg-surface-container-highest/60 text-on-surface font-body-sm text-[12px] placeholder:text-on-surface-variant/50 border border-outline-variant/30 focus:outline-none focus:border-primary transition-all resize-none"
                      />
                    </div>

                    <div>
                      <label className="w-full py-2.5 px-4 rounded-xl bg-surface-container-highest hover:bg-surface-container-highest/80 text-on-surface font-label-caps text-[11px] font-bold border border-outline-variant/30 flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm">
                        <span className="material-symbols-outlined text-[16px] text-amber-500">add_a_photo</span>
                        <span>{attachedFileName ? attachedFileName : t('reviews.form.uploadBtn')}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setAttachedFileName(e.target.files[0].name);
                            }
                          }}
                        />
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 px-6 rounded-2xl bg-primary hover:bg-primary/90 text-background font-display-lg text-[13px] font-extrabold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-primary/30 active:scale-95 cursor-pointer disabled:opacity-60"
                    >
                      <span className="material-symbols-outlined text-[18px]">verified</span>
                      <span>{submitting ? '...' : t('reviews.form.submitBtn')}</span>
                    </button>

                    <div className="flex items-center justify-center gap-1.5 text-center text-on-surface-variant font-label-sm text-[10px]">
                      <span className="material-symbols-outlined text-[13px] text-amber-500">lock</span>
                      <span>{t('reviews.form.privacyNote')}</span>
                    </div>
                  </form>
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
