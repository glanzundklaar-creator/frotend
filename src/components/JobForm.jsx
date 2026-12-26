import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';

export default function JobForm({ isOpen, onClose }) {
  const { t } = useTranslation();
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
    license: 'B',
    experience: '0-1',
    langs: '',
    city: '',
    permit: 'EU',
    avail: '',
    note: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFailed(false);

    try {
      await api.submitJob(formData);
    } catch {
      setFailed(true);
      return;
    } finally {
      setSubmitting(false);
    }

    const message = `*Bewerbung bei Glanz & Klar*
*Name:* ${formData.name}
*E-Mail:* ${formData.email}
*Age:* ${formData.age}
*License:* ${formData.license}
*Experience:* ${formData.experience} Years
*Languages:* ${formData.langs}
*City/Residence:* ${formData.city}
*Work Permit:* ${formData.permit}
*Availability:* ${formData.avail}
*Note:* ${formData.note}`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/491717070019?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    onClose();
  };

  return (
    <>
      <div 
        className={`fixed bottom-0 left-0 w-full z-[100] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="w-full bg-surface-container-highest/95 backdrop-blur-2xl border-t border-primary/30 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] relative rounded-t-3xl pb-8 max-h-[90vh] overflow-y-auto">
          
          <div className="max-w-4xl mx-auto px-6 pt-10">
            <div className="flex justify-between items-start mb-8 pb-6 border-b border-primary/20">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-amber-500 text-[40px]">work</span>
                <div>
                  <h3 className="font-display-lg text-[28px] text-on-surface tracking-wide uppercase">{t('job.title')}</h3>
                  <p className="font-body-md text-on-surface-variant opacity-80 mt-1">{t('job.subtitle')}</p>
                </div>
              </div>
              <button onClick={onClose} className="w-12 h-12 rounded-full bg-background border border-outline-variant/30 flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary transition-all shadow-md cursor-pointer">
                <span className="material-symbols-outlined">expand_more</span>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="font-label-sm text-primary uppercase tracking-widest text-[11px]">{t('job.name')} *</label>
                  <input required type="text" name="name" value={formData.name} onChange={handleChange} className="bg-background border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-colors" />
                </div>
                
                <div className="flex flex-col gap-2">
                  <label htmlFor="job-email" className="font-label-sm text-primary uppercase tracking-widest text-[11px]">{t('job.email')} *</label>
                  <input id="job-email" required type="email" autoComplete="email" maxLength={160} pattern="[^\s@]+@[^\s@]+\.[A-Za-z]{2,}" dir="ltr" name="email" value={formData.email} onChange={handleChange} placeholder={t('form.email.placeholder')} className="bg-background border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-colors" />
                  <span className="text-[12px] text-on-surface-variant">{t('job.email.hint')}</span>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-label-sm text-primary uppercase tracking-widest text-[11px]">{t('job.age')} *</label>
                  <input required type="number" name="age" value={formData.age} onChange={handleChange} className="bg-background border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-colors" />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-label-sm text-primary uppercase tracking-widest text-[11px]">{t('job.license')}</label>
                  <select name="license" value={formData.license} onChange={handleChange} className="bg-background border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer">
                    <option value="None">-</option>
                    <option value="B">Class B (PKW)</option>
                    <option value="C1">Class C1 (Transporter)</option>
                    <option value="C">Class C (LKW)</option>
                    <option value="CE">Class CE</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-label-sm text-primary uppercase tracking-widest text-[11px]">{t('job.exp')}</label>
                  <select name="experience" value={formData.experience} onChange={handleChange} className="bg-background border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer">
                    <option value="0-1">0 - 1</option>
                    <option value="1-3">1 - 3</option>
                    <option value="3-5">3 - 5</option>
                    <option value="5+">5+</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-label-sm text-primary uppercase tracking-widest text-[11px]">{t('job.langs')}</label>
                  <input type="text" name="langs" value={formData.langs} onChange={handleChange} placeholder="Deutsch, English, العربية..." className="bg-background border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-colors" />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-label-sm text-primary uppercase tracking-widest text-[11px]">{t('job.city')}</label>
                  <input required type="text" name="city" value={formData.city} onChange={handleChange} placeholder="Bautzen, Görlitz, Kamenz, Dresden..." className="bg-background border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-colors" />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-label-sm text-primary uppercase tracking-widest text-[11px]">{t('job.permit')}</label>
                  <select name="permit" value={formData.permit} onChange={handleChange} className="bg-background border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer">
                    <option value="EU">{t('job.permit.eu')}</option>
                    <option value="Valid">{t('job.permit.valid')}</option>
                    <option value="Sponsor">{t('job.permit.sponsor')}</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-label-sm text-primary uppercase tracking-widest text-[11px]">{t('job.avail')}</label>
                  <input required type="text" name="avail" value={formData.avail} onChange={handleChange} placeholder={t('job.avail.ph')} className="bg-background border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-colors" />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-label-sm text-primary uppercase tracking-widest text-[11px]">{t('job.note')}</label>
                <textarea name="note" value={formData.note} onChange={handleChange} rows="3" className="bg-background border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-colors resize-none"></textarea>
              </div>

              {failed && <p role="alert" className="text-red-500 font-bold">{t('job.failed')}</p>}

              <button type="submit" disabled={submitting} className="mt-4 w-full py-5 rounded-2xl bg-primary text-background font-display-lg text-[20px] hover:bg-primary/90 transition-colors shadow-lg shadow-primary/30 flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60">
                <span className="material-symbols-outlined">send</span>
                {t('job.send')}
              </button>
            </form>
            
          </div>
        </div>
      </div>
      
      <div 
        className={`fixed inset-0 bg-background/80 z-[90] backdrop-blur-sm transition-opacity duration-500 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      ></div>
    </>
  );
}
