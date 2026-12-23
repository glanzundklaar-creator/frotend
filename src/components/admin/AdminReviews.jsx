import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getAdminText } from '../../data/adminData';
import { T } from '../../app/lang';

export default function AdminReviews({ reviews = [], onUpdateReviewStatus, onAddReply, onDeleteReview }) {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const isRtl = lang === 'ar';

  const [filterRating, setFilterRating] = useState('all');
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [replyText, setReplyText] = useState('');

  const tTxt = {
    title: {
      de: 'Kundenbewertungen & Qualitäts-Audits',
      en: 'Client Reviews & Quality Audits',
      ar: 'إدارة تقييمات العملاء وملاحظات الجودة'
    },
    subtitle: {
      de: 'Freigabe, Moderation und Management-Antworten auf Service-Bewertungen',
      en: 'Approval, moderation, and official management replies to client reviews',
      ar: 'مراجعة كافة تقييمات العملاء، تثبيتها على الموقع، والرد الرسمي عليها'
    },
    satisfaction: {
      de: '99.4% Kundenzufriedenheit',
      en: '99.4% Client Satisfaction',
      ar: 'رضا العملاء 99.4%'
    },
    pinned: {
      de: 'Gepinnt',
      en: 'Pinned',
      ar: 'مثبت بالرئيسية'
    },
    pin: {
      de: 'Pinnen',
      en: 'Pin',
      ar: 'تثبيت'
    },
    reply: {
      de: 'Antworten',
      en: 'Reply',
      ar: 'رد الإدارة'
    },
    officialReply: {
      de: 'Offizielle Management-Antwort (Atelier Bautzen):',
      en: 'Official Management Response (Atelier Bautzen):',
      ar: 'رد الإدارة التنفيذية (Atelier Bautzen):'
    },
    replyPlaceholder: {
      de: 'Offizielle Antwort der Betriebsleitung verfassen...',
      en: 'Compose official executive response...',
      ar: 'اكتب رد الإدارة التنفيذية للعميل...'
    },
    sendReply: {
      de: 'Antwort Senden',
      en: 'Post Reply',
      ar: 'نشر الرد'
    }
  };
  const getT = (k) => tTxt[k]?.[lang] || tTxt[k]?.de;

  const starFilters = [
    { id: 'all', labelDe: 'Alle Sterne', labelEn: 'All Stars', labelAr: 'جميع النجوم' },
    { id: '5', labelDe: '5 Sterne ★★★★★', labelEn: '5 Stars ★★★★★', labelAr: '5 نجوم ★★★★★' },
    { id: '4', labelDe: '4 Sterne ★★★★☆', labelEn: '4 Stars ★★★★☆', labelAr: '4 نجوم ★★★★☆' },
    { id: '3', labelDe: '3 Sterne ★★★☆☆', labelEn: '3 Stars ★★★☆☆', labelAr: '3 نجوم ★★★☆☆' }
  ];

  const filteredReviews = reviews.filter(rev => {
    if (filterRating === 'all') return true;
    return rev.rating === Number(filterRating);
  });

  const handleSendReply = (reviewId) => {
    if (!replyText.trim()) return;
    onAddReply(reviewId, replyText);
    setActiveReplyId(null);
    setReplyText('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-display-lg text-2xl font-black text-on-surface flex items-center gap-3">
            <span className="material-symbols-outlined text-amber-500 text-[28px]">reviews</span>
            <span>{getT('title')}</span>
          </h2>
          <p className="text-xs text-on-surface-variant font-label-caps tracking-wider uppercase mt-1">
            {getT('subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/30 px-4 py-2 rounded-2xl">
          <span className="material-symbols-outlined text-amber-500 text-[26px]">hotel_class</span>
          <div>
            <div className="text-lg font-black text-amber-500">
              {reviews.length > 0
                ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length).toFixed(2)
                : '0.0'}{' '}
              / 5.0
            </div>
            <div className="text-[10px] text-on-surface-variant">
              {reviews.length} {T('تقييم')}
            </div>
          </div>
        </div>
      </div>

      <div className="frosted-glass-premium rounded-2xl p-3 border border-outline-variant/30 flex flex-wrap gap-2 items-center">
        {starFilters.map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilterRating(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterRating === tab.id
                ? 'bg-primary text-background shadow-sm'
                : 'bg-surface-container-highest/40 hover:bg-surface-container-highest text-on-surface-variant'
            }`}
          >
            {lang === 'ar' ? tab.labelAr : lang === 'en' ? tab.labelEn : tab.labelDe}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <div className="frosted-glass-premium rounded-3xl p-12 border border-dashed border-outline-variant/40 text-center space-y-2">
            <span className="material-symbols-outlined text-[40px] text-amber-500">rate_review</span>
            <p className="font-bold text-on-surface text-base">
              {T('لا توجد تقييمات مسجلة حالياً (0)')}
            </p>
          </div>
        ) : filteredReviews.map((rev) => (
          <div
            key={rev.id}
            className="frosted-glass-premium rounded-3xl p-6 border border-outline-variant/30 shadow-lg space-y-4 hover:border-primary/40 transition-all"
          >
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-on-surface text-base">{rev.author}</h4>
                  <span className="text-[11px] text-on-surface-variant">• {rev.location}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="material-symbols-outlined text-[16px]">
                        {i < rev.rating ? 'star' : 'star_border'}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11px] text-primary font-bold">{rev.service}</span>
                  {rev.crew && <span className="text-[11px] text-on-surface-variant">({rev.crew})</span>}
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => onUpdateReviewStatus(rev.id, rev.status === 'published' || rev.status === 'featured' ? 'pending' : 'published')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    rev.status === 'published' || rev.status === 'featured'
                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                      : 'bg-primary text-background border-primary'
                  }`}
                >
                  {rev.status === 'published' || rev.status === 'featured' ? T('ظاهر بالموقع، اخفيه') : T('انشره بالموقع')}
                </button>
                <button
                  onClick={() => onUpdateReviewStatus(rev.id, rev.status === 'featured' ? 'published' : 'featured')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                    rev.status === 'featured'
                      ? 'bg-amber-500/20 text-amber-500 border-amber-500/40'
                      : 'bg-surface-container-highest text-on-surface-variant border-outline-variant/30 hover:border-amber-500/40'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">push_pin</span>
                  <span>{rev.status === 'featured' ? getT('pinned') : getT('pin')}</span>
                </button>

                <button
                  onClick={() => setActiveReplyId(activeReplyId === rev.id ? null : rev.id)}
                  className="px-3 py-1 rounded-xl bg-surface-container-highest hover:bg-primary/20 text-on-surface hover:text-primary text-xs font-bold border border-outline-variant/30 flex items-center gap-1 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px] text-amber-500">reply</span>
                  <span>{getT('reply')}</span>
                </button>

                {onDeleteReview && (
                  <button
                    onClick={() => onDeleteReview(rev.id)}
                    className="p-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 transition-all cursor-pointer"
                    title={T('حذف التقييم')}
                  >
                    <span className="material-symbols-outlined text-[15px]">delete</span>
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs text-on-surface leading-relaxed italic">
              "{getAdminText(rev, 'comment', lang)}"
            </p>

            {rev.managementReply && (
              <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary/20 space-y-1 text-xs">
                <span className="font-bold text-primary flex items-center gap-1 text-[11px]">
                  <span className="material-symbols-outlined text-[14px]">shield_person</span>
                  {getT('officialReply')}
                </span>
                <p className="text-on-surface-variant leading-relaxed">{rev.managementReply}</p>
              </div>
            )}

            {activeReplyId === rev.id && (
              <div className="pt-3 border-t border-outline-variant/20 flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={getT('replyPlaceholder')}
                  className="flex-1 px-3 py-2 rounded-xl frosted-input text-xs text-on-surface border border-outline-variant/30 focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  onClick={() => handleSendReply(rev.id)}
                  className="px-4 py-2 rounded-xl bg-primary text-background font-bold text-xs hover:brightness-110 shadow-sm shrink-0 cursor-pointer"
                >
                  {getT('sendReply')}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}