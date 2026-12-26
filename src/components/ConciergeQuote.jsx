import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';

export default function ConciergeQuote() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;

  const [activeOffers, setActiveOffers] = useState([]);

  useEffect(() => {
    let mounted = true;
    const loadOffers = async () => {
      try {
        const list = await api.getOffers(true);
        if (mounted && Array.isArray(list)) {
          setActiveOffers(list);
          return;
        }
      } catch {
        try {
          const saved = localStorage.getItem('gk_custom_offers');
          if (saved && mounted) {
            const parsed = JSON.parse(saved);
            setActiveOffers(parsed.filter((o) => o.isActive !== false));
          }
        } catch {
        }
      }
    };
    loadOffers();
    return () => {
      mounted = false;
    };
  }, []);

  const [propertyType, setPropertyType] = useState('apartment');
  const [area, setArea] = useState(100);

  const serviceOptions = [
    {
      id: 'window',
      offerServiceId: 'srv-glass',
      titleKey: 'form.service.opt1',
      subKey: 'form.service.opt1.sub',
      icon: 'window',
      img: '/assets/Architectural_window_squeegee_icon_20261021231605.jpg'
    },
    {
      id: 'corporate',
      offerServiceId: 'srv-office',
      titleKey: 'form.service.opt2',
      subKey: 'form.service.opt2.sub',
      icon: 'domain',
      img: '/assets/Executive_office_desk_with_laptop_20261021231600.jpg'
    },
    {
      id: 'thermo',
      offerServiceId: 'srv-deep',
      titleKey: 'form.service.opt3',
      subKey: 'form.service.opt3.sub',
      icon: 'auto_awesome',
      img: '/assets/Steam_sanitation_wand_nozzle_20261021231558.jpg'
    },
    {
      id: 'penthouse',
      offerServiceId: 'srv-residential',
      titleKey: 'form.service.opt4',
      subKey: 'form.service.opt4.sub',
      icon: 'apartment',
      img: '/assets/Polishing_disc_and_dropper_bottle_20261021231608.jpg'
    }
  ];

  const [selectedService, setSelectedService] = useState(serviceOptions[0]);

  const matchingOffer = activeOffers.find(
    (o) => o.serviceId === selectedService.offerServiceId && o.isActive !== false
  );

  const cadenceOptions = [
    { id: 'onetime', titleKey: 'form.cadence.opt1', tagKey: 'form.cadence.standardTag' },
    { id: 'weekly', titleKey: 'form.cadence.opt2', tagKey: 'form.cadence.exclusivTag' },
    { id: 'biweekly', titleKey: 'form.cadence.opt3', tagKey: 'form.cadence.vorteilTag' },
    { id: 'monthly', titleKey: 'form.cadence.opt4', tagKey: 'form.cadence.retentionTag' }
  ];
  const [selectedCadence, setSelectedCadence] = useState(cadenceOptions[1]); // Default weekly

  const dateOptions = [
    { id: 'express', labelKey: 'form.date.express', icon: 'bolt' },
    { id: 'this_week', labelKey: 'form.date.this_week', icon: 'calendar_today' },
    { id: 'next_week', labelKey: 'form.date.next_week', icon: 'calendar_month' },
    { id: 'custom', labelKey: 'form.date.custom', icon: 'event_available' }
  ];
  const [selectedDateOption, setSelectedDateOption] = useState(dateOptions[0].id);

  const [customDayKey, setCustomDayKey] = useState('tomorrow');
  const [customTimeSlot, setCustomTimeSlot] = useState('08:00 - 12:00');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const calculateBaseEstimate = () => {
    let base = 180;
    let ratePerMeter = 1.4;
    if (propertyType === 'villa') {
      base = 350;
      ratePerMeter = 1.9;
    } else if (propertyType === 'commercial') {
      base = 260;
      ratePerMeter = 1.6;
    }

    const calculated = base + Math.max(0, (area - 80) * ratePerMeter);
    return Math.round(calculated);
  };

  const calculateEstimate = () => {
    const raw = calculateBaseEstimate();
    if (matchingOffer && Number(matchingOffer.discountPercent) > 0) {
      return Math.round(raw * (1 - Number(matchingOffer.discountPercent) / 100));
    }
    return raw;
  };

  const handleServiceSelect = (srv) => {
    setSelectedService(srv);
  };

  const getFormattedDateString = () => {
    if (selectedDateOption === 'express') return t('form.date.express');
    if (selectedDateOption === 'this_week') return t('form.date.this_week');
    if (selectedDateOption === 'next_week') return t('form.date.next_week');
    const dayLabel = customDayKey === 'today' ? t('form.date.today') : customDayKey === 'tomorrow' ? t('form.date.tomorrow') : t('form.date.dayAfterTomorrow');
    return `${dayLabel} • ${customTimeSlot}`;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    const dateString = getFormattedDateString();
    const serviceName = t(selectedService.titleKey);
    const cadenceName = t(selectedCadence.titleKey);
    const finalEstimate = calculateEstimate();
    const discountPercent = matchingOffer ? `${matchingOffer.discountPercent}%` : '0%';

    const orderPayload = {
      clientName: name || 'Kunde',
      clientEmail: email || '',
      propertyType,
      serviceId: selectedService.offerServiceId,
      serviceTitleDe: serviceName,
      serviceTitleEn: serviceName,
      serviceTitleAr: serviceName,
      area: `${area} m²`,
      cadence: cadenceName,
      scheduledTimeDe: dateString,
      scheduledTimeEn: dateString,
      scheduledTimeAr: dateString,
      address: '02625 Bautzen / Region',
      status: 'pending',
      price: `€${finalEstimate}`,
      numericPrice: finalEstimate,
      discount: discountPercent,
      appliedOfferCode: matchingOffer?.discountCode || '',
      notesDe: notes || '',
      notesEn: notes || '',
      notesAr: notes || ''
    };

    try {
      await api.createOrder(orderPayload);
    } catch {
    }

    const message = `*Glanz & Klar — Anfrage*
──────────────────────────
*Name:* ${name || 'Kunde'}
*E-Mail:* ${email || 'Nicht angegeben'}
*Service:* ${serviceName}
*Fläche:* ${area} m²
*Objekt-Typ:* ${propertyType.toUpperCase()}
*Gewünschter Termin:* ${dateString}
*Turnus:* ${cadenceName}${matchingOffer ? `\n*Angebot:* -${matchingOffer.discountPercent}% (${matchingOffer.discountCode || 'AKTION'})` : ''}
*Besondere Anforderungen:* ${notes || 'Keine Besonderheiten angegeben'}
*Kalkulierter Richtpreis:* ca. €${finalEstimate}
──────────────────────────
Anfrage gesendet über Glanz & Klar (Bautzen).`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/491717070019?text=${encoded}`, '_blank');
    setSubmitted(true);
  };

  return (
    <section id="concierge" className="w-full px-4 lg:px-16 py-28 relative z-10 bg-background border-t border-outline-variant/15 overflow-hidden">
      
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-10 -right-32 w-96 h-96 bg-primary/15 rounded-full blur-[160px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto flex flex-col gap-16 relative z-10">
        
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-surface-container-highest/60 backdrop-blur-md border border-primary/30 px-4 py-1.5 rounded-full mb-4 shadow-sm">
            <span className="material-symbols-outlined text-amber-500 text-[16px]">room_service</span>
            <span className="font-label-caps text-[11px] text-primary tracking-[0.2em] uppercase font-bold">
              {t('concierge.tag')}
            </span>
          </div>
          <h2 className="font-display-lg text-[32px] md:text-[50px] text-on-surface font-extrabold tracking-tight leading-tight">
            {t('concierge.title')}
          </h2>
          <p className="font-body-lg text-[16px] md:text-[18px] text-on-surface-variant leading-relaxed mt-4">
            {t('concierge.desc')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          <div className="lg:col-span-5 flex flex-col gap-8">
            
            <div className="backdrop-blur-2xl bg-surface-container-low/70 rounded-3xl p-8 border border-outline-variant/30 shadow-2xl flex flex-col gap-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-all pointer-events-none"></div>
              
              <h3 className="font-label-caps text-[12px] text-primary tracking-[0.2em] uppercase font-bold border-b border-outline-variant/20 pb-4 flex items-center justify-between">
                <span>{t('concierge.dispatchTitle')}</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </h3>

              <a 
                href="tel:+491717070019" 
                className="flex items-center gap-4 p-3 rounded-2xl bg-surface-container-highest/30 hover:bg-surface-container-highest border border-outline-variant/20 hover:border-primary/40 transition-all duration-300 cursor-pointer"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shrink-0">
                  <span className="material-symbols-outlined text-[24px] text-amber-500">phone_in_talk</span>
                </div>
                <div>
                  <span className="font-label-caps text-[10px] text-on-surface-variant tracking-wider uppercase font-semibold block">
                    {t('concierge.hotline.label')}
                  </span>
                  <span className="font-display-lg text-[17px] text-on-surface font-bold">
                    {t('concierge.hotline.val')}
                  </span>
                </div>
              </a>

              <a 
                href="mailto:support@glanzundklarde.com" 
                className="flex items-center gap-4 p-3 rounded-2xl bg-surface-container-highest/30 hover:bg-surface-container-highest border border-outline-variant/20 hover:border-primary/40 transition-all duration-300 cursor-pointer"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shrink-0">
                  <span className="material-symbols-outlined text-[24px] text-amber-500">mail</span>
                </div>
                <div>
                  <span className="font-label-caps text-[10px] text-on-surface-variant tracking-wider uppercase font-semibold block">
                    {t('concierge.desk.label')}
                  </span>
                  <span className="font-display-lg text-[16px] text-on-surface font-bold">
                    {t('concierge.desk.val')}
                  </span>
                </div>
              </a>

              <div className="flex items-start gap-4 p-3.5 rounded-2xl bg-surface-container-highest/40 border border-outline-variant/20">
                <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shrink-0 mt-1">
                  <span className="material-symbols-outlined text-[24px] text-amber-500">location_on</span>
                </div>
                <div>
                  <span className="font-label-caps text-[10px] text-on-surface-variant tracking-wider uppercase font-semibold block">
                    {t('concierge.atelier.label')}
                  </span>
                  <span className="font-display-lg text-[15px] text-on-surface font-bold block mt-0.5">
                    {t('concierge.atelier.val')}
                  </span>
                  <span className="font-body-md text-[12px] text-on-surface-variant opacity-80 mt-1 block">
                    {t('concierge.atelier.hours')}
                  </span>
                </div>
              </div>
            </div>

            <div className="frosted-glass-premium rounded-3xl p-8 border border-primary/30 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-primary/5 pointer-events-none"></div>

              <div className="flex items-center justify-between mb-6 relative z-10">
                <div>
                  <h4 className="font-display-lg text-[18px] text-on-surface font-bold">
                    {t('quote.title')}
                  </h4>
                  <span className="text-[11px] text-on-surface-variant font-medium">
                    {t('quote.subtitle')}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 bg-primary/15 text-primary text-[10px] font-extrabold uppercase px-3 py-1 rounded-full border border-primary/30 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  {t('quote.badge')}
                </span>
              </div>

              <div className="flex flex-col gap-2 mb-6 relative z-10">
                <label className="font-label-caps text-[11px] text-on-surface-variant font-bold tracking-wider">
                  {t('quote.propType')}
                </label>
                <div className="grid grid-cols-3 gap-2 p-1.5 bg-surface-container-highest/60 backdrop-blur-md rounded-2xl border border-outline-variant/30">
                  {[
                    { id: 'apartment', label: t('quote.apartment') },
                    { id: 'villa', label: t('quote.villa') },
                    { id: 'commercial', label: t('quote.commercial') },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPropertyType(tab.id)}
                      className={`py-2 text-[12px] font-bold rounded-xl transition-all duration-300 cursor-pointer ${
                        propertyType === tab.id
                          ? 'bg-primary text-background shadow-lg shadow-primary/20 scale-[1.02]'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-5 border-t border-outline-variant/20 flex items-end justify-between relative z-10">
                <div>
                  <span className="font-label-caps text-[11px] text-on-surface-variant tracking-wider uppercase font-semibold block">
                    {t('quote.starting')}:
                  </span>
                  <span className="text-[11px] text-primary font-bold inline-flex items-center gap-1 mt-0.5">
                    <span className="material-symbols-outlined text-[14px] text-amber-500">verified</span>
                    {t('quote.luxuryStandard')}
                  </span>
                  {matchingOffer && (
                    <span className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-500 text-[10px] font-black">
                      -{matchingOffer.discountPercent}% {matchingOffer.discountCode || 'RABATT'}
                    </span>
                  )}
                </div>
                <div className="text-right">
                  {matchingOffer && (
                    <span className="block text-sm line-through text-on-surface-variant/60 font-bold">
                      €{calculateBaseEstimate()}
                    </span>
                  )}
                  <span className="font-display-lg text-[38px] font-black text-red-500 leading-none tracking-tight drop-shadow-[0_0_12px_rgba(239,68,68,0.4)]">
                    €{calculateEstimate()}
                  </span>
                </div>
              </div>
            </div>

          </div>

          <div className="lg:col-span-7 frosted-glass-premium rounded-3xl p-8 lg:p-10 border border-primary/30 shadow-2xl relative overflow-hidden backdrop-blur-3xl">
            <div className="absolute -top-32 -right-32 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="mb-8 relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/25 mb-3">
                <span className="material-symbols-outlined text-amber-500 text-[14px]">auto_awesome</span>
                <span className="font-label-caps text-[10px] text-primary tracking-widest font-black uppercase">
                  {t('form.step1')}
                </span>
              </div>
              <h3 className="font-display-lg text-[26px] md:text-[32px] text-on-surface font-extrabold tracking-tight">
                {t('form.title')}
              </h3>
              <p className="font-body-md text-[14px] text-on-surface-variant mt-2 leading-relaxed">
                {t('form.subtitle')}
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-8 relative z-10">
              
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <label className="font-label-caps text-[11px] text-on-surface font-black tracking-widest uppercase flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-amber-500 text-[16px]">cleaning_services</span>
                    <span>{t('form.service')} *</span>
                  </label>
                  <span className="text-[11px] text-on-surface-variant font-medium">
                    {t('form.service.hint')}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {serviceOptions.map((srv) => {
                    const isSelected = selectedService.id === srv.id;
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => handleServiceSelect(srv)}
                        className={`group p-4 rounded-2xl text-left rtl:text-right border transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[110px] cursor-pointer ${
                          isSelected
                            ? 'backdrop-blur-xl bg-surface-container-highest/80 border-primary shadow-[0_0_20px_rgba(56,189,248,0.2)] ring-1 ring-primary/40'
                            : 'backdrop-blur-md bg-surface-container-highest/30 border-outline-variant/30 hover:border-primary/40 hover:bg-surface-container-highest/50'
                        }`}
                      >
                        <div className="flex items-start justify-between w-full mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl overflow-hidden border border-outline-variant/30 group-hover:border-primary/50 transition-colors shadow-sm shrink-0 bg-surface-container-highest">
                              <img src={srv.img} alt={t(srv.titleKey)} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            </div>
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
                              isSelected ? 'bg-primary/20 text-primary border border-primary/50' : 'bg-surface-container-highest border border-outline-variant/30 text-amber-500'
                            }`}>
                              <span className="material-symbols-outlined text-[18px] text-amber-500">{srv.icon}</span>
                            </div>
                          </div>

                          {isSelected && (
                            <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary flex items-center justify-center text-primary shadow-sm">
                              <span className="material-symbols-outlined text-[15px]">check</span>
                            </div>
                          )}
                        </div>

                        <div>
                          <h5 className={`font-display-lg text-[14px] font-bold leading-snug transition-colors ${
                            isSelected ? 'text-primary' : 'text-on-surface'
                          }`}>
                            {t(srv.titleKey)}
                          </h5>
                          <p className="font-body-md text-[11px] text-on-surface-variant line-clamp-1 mt-0.5 opacity-80">
                            {t(srv.subKey)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-6 pt-4 border-t border-outline-variant/20">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/25">
                  <span className="material-symbols-outlined text-amber-500 text-[14px]">tune</span>
                  <span className="font-label-caps text-[10px] text-primary tracking-widest font-black uppercase">
                    {t('form.step2')}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <label className="font-label-caps text-[11px] text-on-surface font-black tracking-widest uppercase flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-amber-500 text-[16px]">square_foot</span>
                      <span>{t('form.area')} *</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setArea((prev) => Math.max(30, prev - 10))}
                        className="w-7 h-7 rounded-lg bg-surface-container-highest border border-outline-variant/30 text-on-surface hover:border-primary flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
                      >
                        -
                      </button>
                      <span className="font-display-lg text-[16px] font-black text-red-500 px-3 py-1 rounded-lg bg-surface-container-highest border border-red-500/30 min-w-[75px] text-center drop-shadow-[0_0_8px_rgba(239,68,68,0.2)]">
                        {area} m²
                      </span>
                      <button
                        type="button"
                        onClick={() => setArea((prev) => Math.min(600, prev + 10))}
                        className="w-7 h-7 rounded-lg bg-surface-container-highest border border-outline-variant/30 text-on-surface hover:border-primary flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-6 gap-2">
                    {[50, 100, 180, 250, 400, 600].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setArea(preset)}
                        className={`py-1.5 text-[11px] font-bold rounded-xl border transition-all cursor-pointer ${
                          area === preset
                            ? 'bg-primary text-background border-primary shadow-sm'
                            : 'bg-surface-container-highest/40 border-outline-variant/20 text-on-surface-variant hover:text-on-surface hover:border-primary/40'
                        }`}
                      >
                        {preset} m²
                      </button>
                    ))}
                  </div>

                  <input 
                    type="range" 
                    min="30" 
                    max="600" 
                    step="10" 
                    value={area} 
                    onChange={(e) => setArea(Number(e.target.value))}
                    className="w-full accent-primary cursor-pointer mt-1"
                  />
                </div>

                <div className="flex flex-col gap-2.5">
                  <label className="font-label-caps text-[11px] text-on-surface font-black tracking-widest uppercase flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-amber-500 text-[16px]">event_repeat</span>
                    <span>{t('form.cadence')}</span>
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {cadenceOptions.map((cad) => {
                      const isSelected = selectedCadence.id === cad.id;
                      return (
                        <button
                          key={cad.id}
                          type="button"
                          onClick={() => setSelectedCadence(cad)}
                          className={`p-3 rounded-xl border text-left rtl:text-right flex items-center justify-between transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-surface-container-highest/80 border-primary text-primary shadow-md'
                              : 'bg-surface-container-highest/30 border-outline-variant/30 text-on-surface-variant hover:text-on-surface hover:border-primary/40'
                          }`}
                        >
                          <span className="font-display-lg text-[13px] font-bold">
                            {t(cad.titleKey)}
                          </span>
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                            isSelected ? 'bg-primary text-background border-primary' : 'bg-surface-container-highest border-outline-variant/30 text-on-surface-variant'
                          }`}>
                            {t(cad.tagKey)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <label className="font-label-caps text-[11px] text-on-surface font-black tracking-widest uppercase flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-amber-500 text-[16px]">calendar_month</span>
                    <span>{t('form.date')} *</span>
                  </label>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {dateOptions.map((dOpt) => {
                      const isSelected = selectedDateOption === dOpt.id;
                      return (
                        <button
                          key={dOpt.id}
                          type="button"
                          onClick={() => setSelectedDateOption(dOpt.id)}
                          className={`p-3 rounded-xl border text-[12px] font-bold text-center flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-primary text-background border-primary shadow-md scale-[1.02]'
                              : 'bg-surface-container-highest/40 border-outline-variant/30 text-on-surface-variant hover:text-on-surface hover:border-primary/40'
                          }`}
                        >
                          <span className={`material-symbols-outlined text-[16px] ${isSelected ? 'text-background' : 'text-amber-500'}`}>
                            {dOpt.icon}
                          </span>
                          <span>{t(dOpt.labelKey)}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedDateOption === 'custom' && (
                    <div className="p-4 rounded-2xl bg-surface-container-highest/60 border border-primary/30 flex flex-col sm:flex-row gap-4 items-center justify-between animate-fade-in-up">
                      <div className="flex flex-col gap-1 w-full sm:w-1/2">
                        <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                          {t('form.date.dayLabel')}
                        </span>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'today', labelKey: 'form.date.today' },
                            { id: 'tomorrow', labelKey: 'form.date.tomorrow' },
                            { id: 'dayAfterTomorrow', labelKey: 'form.date.dayAfterTomorrow' }
                          ].map((d) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => setCustomDayKey(d.id)}
                              className={`py-1.5 text-[11px] font-bold rounded-lg border transition-all cursor-pointer ${
                                customDayKey === d.id
                                  ? 'bg-primary text-background border-primary'
                                  : 'bg-surface-container-low border-outline-variant/30 text-on-surface'
                              }`}
                            >
                              {t(d.labelKey)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 w-full sm:w-1/2">
                        <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                          {t('form.date.timeSlotLabel')}
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {['08:00 - 12:00', '13:00 - 18:00'].map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setCustomTimeSlot(slot)}
                              className={`py-1.5 text-[11px] font-bold rounded-lg border transition-all cursor-pointer ${
                                customTimeSlot === slot
                                  ? 'bg-primary text-background border-primary'
                                  : 'bg-surface-container-low border-outline-variant/30 text-on-surface'
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

              </div>

              <div className="space-y-6 pt-4 border-t border-outline-variant/20">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/25">
                  <span className="material-symbols-outlined text-amber-500 text-[14px]">shield_person</span>
                  <span className="font-label-caps text-[10px] text-primary tracking-widest font-black uppercase">
                    {t('form.step3')}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="font-label-caps text-[11px] text-on-surface font-bold tracking-wider uppercase flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-amber-500 text-[15px]">person</span>
                      <span>{t('form.name')} *</span>
                    </label>
                    <input 
                      type="text" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('form.name.placeholder')}
                      className="w-full px-4 py-3.5 rounded-2xl bg-surface-container-highest/50 backdrop-blur-md border border-outline-variant/30 text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 text-[14px] transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="font-label-caps text-[11px] text-on-surface font-bold tracking-wider uppercase flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-amber-500 text-[15px]">alternate_email</span>
                      <span>{t('form.email')} *</span>
                    </label>
                    <input 
                      type="email" 
                      required
                      pattern="[^\s@]+@[^\s@]+\.[A-Za-z]{2,}"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('form.email.placeholder')}
                      className="w-full px-4 py-3.5 rounded-2xl bg-surface-container-highest/50 backdrop-blur-md border border-outline-variant/30 text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 text-[14px] transition-all"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-label-caps text-[11px] text-on-surface font-bold tracking-wider uppercase flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-amber-500 text-[15px]">edit_note</span>
                    <span>{t('form.notes')}</span>
                  </label>
                  <textarea 
                    rows="3"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t('form.notes.placeholder')}
                    className="w-full px-4 py-3 rounded-2xl bg-surface-container-highest/50 backdrop-blur-md border border-outline-variant/30 text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 text-[14px] transition-all resize-none"
                  ></textarea>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-4 px-6 rounded-2xl bg-primary hover:bg-primary-fixed-dim text-background font-label-caps text-[13px] font-black tracking-widest transition-all duration-300 flex items-center justify-center gap-3 shadow-xl hover:shadow-[0_0_30px_rgba(56,189,248,0.5)] group/btn cursor-pointer"
                  >
                    <span>{t('form.submit')}</span>
                    <span className="material-symbols-outlined text-[18px] group-hover/btn:translate-x-1 rtl:group-hover/btn:-translate-x-1 transition-transform">send</span>
                  </button>
                </div>

                {submitted && (
                  <div className="p-4 rounded-2xl bg-primary/10 border border-primary/30 text-primary text-center text-[13px] font-bold flex items-center justify-center gap-2 animate-fade-in-up">
                    <span className="material-symbols-outlined text-[20px] text-amber-500">verified</span>
                    <span>{t('form.discount.badge')} • {t('form.success.desc')}</span>
                  </div>
                )}

                <div className="flex items-center justify-center gap-2 text-on-surface-variant text-[12px] opacity-80 pt-1">
                  <span className="material-symbols-outlined text-[16px] text-amber-500">lock</span>
                  <span>{t('form.security')}</span>
                </div>

              </div>

            </form>

          </div>

        </div>

      </div>
    </section>
  );
}
