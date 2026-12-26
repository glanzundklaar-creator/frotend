import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { T } from '../../app/lang';

export default function AdminJobs({ jobs = [], onUpdateJobStatus, onReply, onDeleteJob }) {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const [filterStatus, setFilterStatus] = useState('all');

  const tTxt = {
    title: {
      de: 'Bewerbungen & Karriere-Anfragen',
      en: 'Job Applications & Recruitment',
      ar: 'طلبات التوظيف والمتقدمون للعمل'
    },
    subtitle: {
      de: 'Eingehende Bewerbungen über das Karriere-Formular prüfen und verwalten',
      en: 'Review and manage career applications submitted on the website',
      ar: 'مراجعة طلبات التوظيف المستلمة عبر الموقع، وتحديث حالتها، أو التواصل عبر واتساب'
    },
    emptyTitle: {
      de: 'Derzeit liegen keine Bewerbungen vor (Anzahl: 0)',
      en: 'No job applications yet (Count: 0)',
      ar: 'لا توجد طلبات توظيف مستلمة حالياً (العدد: 0)'
    },
    emptyDesc: {
      de: 'Sobald sich Bewerber über das Karriere-Formular auf der Webseite bewerben, erscheinen alle Angaben automatisch hier.',
      en: 'New applications submitted via the website career form will automatically appear here.',
      ar: 'عند تقديم أي متقدم لطلب عمل من خلال نموذج التوظيف بالموقع، ستظهر بياناته تلقائياً هنا.'
    }
  };
  const getT = (k) => tTxt[k]?.[lang] || tTxt[k]?.de;

  const statusLabels = {
    new: { de: 'Neu', en: 'New', ar: 'طلب جديد' },
    reviewed: { de: 'Geprüft', en: 'Reviewed', ar: 'تمت المراجعة' },
    contacted: { de: 'Kontaktiert', en: 'Contacted', ar: 'تم التواصل' },
    hired: { de: 'Eingestellt', en: 'Hired', ar: 'تم التوظيف' },
    rejected: { de: 'Abgelehnt', en: 'Rejected', ar: 'مرفوض' }
  };

  const filtered = jobs.filter((j) => filterStatus === 'all' || j.status === filterStatus);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface-container-low/60 backdrop-blur-md p-6 rounded-3xl border border-outline-variant/30 shadow-md">
        <div>
          <h2 className="font-display-lg text-2xl font-black text-on-surface flex items-center gap-3">
            <span className="material-symbols-outlined text-amber-500 text-[28px]">work</span>
            <span>{getT('title')}</span>
          </h2>
          <p className="text-xs text-on-surface-variant font-label-caps tracking-wider uppercase mt-1">
            {getT('subtitle')}
          </p>
        </div>

        <div className="text-xs font-mono font-bold text-on-surface-variant px-3 py-1.5 rounded-xl bg-surface-container-highest/50 border border-outline-variant/30">
          {T('إجمالي الطلبات:')}{' '}
          <span className="text-red-500 font-black text-sm">{jobs.length}</span>
        </div>
      </div>

      <div className="frosted-glass-premium rounded-2xl p-3 border border-outline-variant/30 flex flex-wrap gap-2 items-center">
        {[
          { id: 'all', de: 'Alle', en: 'All', ar: 'الكل' },
          { id: 'new', de: 'Neu', en: 'New', ar: 'جديد' },
          { id: 'contacted', de: 'Kontaktiert', en: 'Contacted', ar: 'تم التواصل' },
          { id: 'hired', de: 'Eingestellt', en: 'Hired', ar: 'تم التوظيف' },
          { id: 'rejected', de: 'Abgelehnt', en: 'Rejected', ar: 'مرفوض' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === tab.id
                ? 'bg-primary text-background shadow-sm'
                : 'bg-surface-container-highest/40 hover:bg-surface-container-highest text-on-surface-variant'
            }`}
          >
            {lang === 'ar' ? tab.ar : lang === 'en' ? tab.en : tab.de}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="frosted-glass-premium rounded-3xl p-12 border border-dashed border-outline-variant/40 text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
            <span className="material-symbols-outlined text-[32px] text-amber-500">work_history</span>
          </div>
          <h3 className="font-display-lg text-lg font-bold text-on-surface">{getT('emptyTitle')}</h3>
          <p className="text-xs text-on-surface-variant max-w-md mx-auto leading-relaxed">{getT('emptyDesc')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((job) => (
            <div
              key={job.id}
              className="frosted-glass-premium rounded-3xl p-6 border border-outline-variant/30 shadow-lg space-y-4 hover:border-primary/40 transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-display-lg text-lg font-black text-on-surface">{job.name}</h4>
                  <p className="text-xs text-primary font-bold">
                    {job.city} • {job.age} {T('سنة')}
                  </p>
                  {job.email ? <a href={`mailto:${job.email}`} dir="ltr" className="text-xs text-on-surface-variant underline break-all">{job.email}</a> : <span className="text-xs text-amber-500">{T('طلب قديم بدون إيميل')}</span>}
                </div>

                <button
                  onClick={() => onDeleteJob && onDeleteJob(job.id)}
                  className="w-8 h-8 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 flex items-center justify-center transition-colors cursor-pointer"
                  title={T('حذف')}
                >
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs bg-surface-container-highest/30 p-3.5 rounded-2xl border border-outline-variant/20">
                <div>
                  <span className="text-[10px] text-on-surface-variant block">Führerschein</span>
                  <strong className="text-on-surface">{job.license}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-on-surface-variant block">Erfahrung</span>
                  <strong className="text-on-surface">{job.experience} Jahre</strong>
                </div>
                <div>
                  <span className="text-[10px] text-on-surface-variant block">Sprachen</span>
                  <strong className="text-on-surface">{job.langs || '-'}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-on-surface-variant block">Arbeitserlaubnis</span>
                  <strong className="text-on-surface">{job.permit}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] text-on-surface-variant block">Verfügbarkeit</span>
                  <strong className="text-on-surface">{job.avail}</strong>
                </div>
              </div>

              {job.note && (
                <p className="text-xs text-on-surface-variant italic bg-surface-container-low/50 p-3 rounded-xl border border-outline-variant/20">
                  "{job.note}"
                </p>
              )}

              {job.reply ? (
                <div className="text-xs text-on-surface bg-surface-container-low/50 p-3 rounded-xl border border-outline-variant/20">
                  <b>{job.reply.decision === 'hired' ? T('انبعت قبول') : T('انبعت رفض')} · {new Date(job.reply.at).toLocaleDateString('de-DE')}</b>
                  <p dir="auto" className="mt-1 text-on-surface-variant whitespace-pre-line">{job.reply.reason}</p>
                </div>
              ) : null}

              {job.email ? (
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => onReply(job, 'hired')} className="py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-500 border border-emerald-500/40 text-xs font-black cursor-pointer">{T('قبول وإرسال الرد')}</button>
                  <button type="button" onClick={() => onReply(job, 'rejected')} className="py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 text-xs font-black cursor-pointer">{T('رفض وإرسال الرد')}</button>
                </div>
              ) : null}

              <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between gap-2">
                <select
                  value={job.status || 'new'}
                  onChange={(e) => (job.email && ['hired', 'rejected'].includes(e.target.value) ? onReply(job, e.target.value) : onUpdateJobStatus(job.id, e.target.value))}
                  className="bg-surface-container-highest border border-outline-variant/30 rounded-xl px-3 py-1.5 text-xs font-bold text-on-surface cursor-pointer focus:outline-none focus:border-primary"
                >
                  {Object.keys(statusLabels).map((st) => (
                    <option key={st} value={st}>
                      {statusLabels[st][lang] || statusLabels[st].de}
                    </option>
                  ))}
                </select>

                <span className="text-[10px] font-mono text-on-surface-variant">
                  {job.createdAt ? new Date(job.createdAt).toLocaleDateString('de-DE') : ''}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
