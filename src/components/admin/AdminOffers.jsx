import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { attempt } from '../../app/ui';
import { T } from '../../app/lang';

export const DEFAULT_SERVICES_LIST = [
  {
    id: 'srv-office',
    titleDe: 'Büro- & Gewerbereinigung',
    titleEn: 'Office & Commercial Cleaning',
    titleAr: 'تنظيف المكاتب والشركات والمنشآت التجارية',
    category: 'commercial',
    basePrice: '€260',
    icon: 'domain'
  },
  {
    id: 'srv-glass',
    titleDe: 'Glas- & Fassadenreinigung (Osmose)',
    titleEn: 'Glass & Facade Cleaning (Osmosis)',
    titleAr: 'تنظيف النوافذ والواجهات الزجاجية بالتناضح العكسي',
    category: 'exterior',
    basePrice: '€210',
    icon: 'window'
  },
  {
    id: 'srv-deep',
    titleDe: 'Spezialisierte Tiefenreinigung & Heißdampf',
    titleEn: 'Specialized Deep Cleaning & Steam Care',
    titleAr: 'التنظيف العميق والشامل بالبخار الحار',
    category: 'deep',
    basePrice: '€450',
    icon: 'auto_awesome'
  },
  {
    id: 'srv-residential',
    titleDe: 'Komplettpflege für Wohnobjekte & Villen',
    titleEn: 'Complete Residential & Villa Care',
    titleAr: 'العناية المتكاملة بالمنازل والفلل السكنية',
    category: 'residential',
    basePrice: '€380',
    icon: 'apartment'
  },
  {
    id: 'srv-stairwell',
    titleDe: 'Treppenhaus- & Liegenschaftsservice',
    titleEn: 'Stairwell & Facility Maintenance',
    titleAr: 'تنظيف المداخل والأدراج وإدارة المرافق',
    category: 'facility',
    basePrice: '€190',
    icon: 'stairs'
  },
  {
    id: 'srv-construction',
    titleDe: 'Bauendreinigung & Übergabepflege',
    titleEn: 'Post-Construction & Move-in Cleaning',
    titleAr: 'تنظيف ما بعد البناء والتشطيب والتسليم',
    category: 'construction',
    basePrice: '€550',
    icon: 'construction'
  },
  {
    id: 'srv-solar',
    titleDe: 'Solar- & Photovoltaikanlagen-Reinigung',
    titleEn: 'Solar & Photovoltaic Panel Cleaning',
    titleAr: 'تنظيف وصيانة ألواح الطاقة الشمسية',
    category: 'solar',
    basePrice: '€320',
    icon: 'solar_power'
  }
];

export default function AdminOffers() {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const isRtl = lang === 'ar';

  const [offers, setOffers] = useState(() => {
    try {
      const saved = localStorage.getItem('gk_custom_offers');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let mounted = true;
    const fetchOffers = async () => {
      try {
        const list = await api.getOffers(false);
        if (mounted && Array.isArray(list)) {
          setOffers(list);
        }
      } catch {
      }
    };
    fetchOffers();
    return () => {
      mounted = false;
    };
  }, []);

  const [showModal, setShowModal] = useState(false);
  const [editingOfferId, setEditingOfferId] = useState(null);

  const [formData, setFormData] = useState({
    serviceId: DEFAULT_SERVICES_LIST[0].id,
    discountPercent: '15',
    promoTitleAr: 'عرض خاص للعملاء الجدد',
    promoTitleDe: 'Sonderangebot für Neukunden',
    promoTitleEn: 'Special Offer for New Clients',
    discountCode: 'GLANZ2026',
    validUntil: '31.12.2026',
    isActive: true,
    termsAr: 'يسري على أول حجز أو عقود التعاقد الدوري',
    termsDe: 'Gültig für Erstaufträge und regelmäßige Pflegeverträge',
    termsEn: 'Valid for first-time bookings and recurring contracts'
  });

  useEffect(() => {
    try {
      localStorage.setItem('gk_custom_offers', JSON.stringify(offers));
    } catch (e) {
      console.error('Failed to save offers to localStorage', e);
    }
  }, [offers]);

  const handleOpenAdd = () => {
    setEditingOfferId(null);
    setFormData({
      serviceId: DEFAULT_SERVICES_LIST[0].id,
      discountPercent: '15',
      promoTitleAr: 'عرض خاص للعملاء الجدد',
      promoTitleDe: 'Sonderangebot für Neukunden',
      promoTitleEn: 'Special Offer for New Clients',
      discountCode: 'GLANZ2026',
      validUntil: '31.12.2026',
      isActive: true,
      termsAr: 'يسري على أول حجز أو عقود التعاقد الدوري',
      termsDe: 'Gültig für Erstaufträge und regelmäßige Pflegeverträge',
      termsEn: 'Valid for first-time bookings and recurring contracts'
    });
    setShowModal(true);
  };

  const handleOpenEdit = (offer) => {
    setEditingOfferId(offer.id);
    setFormData({
      serviceId: offer.serviceId,
      discountPercent: offer.discountPercent,
      promoTitleAr: offer.promoTitleAr || '',
      promoTitleDe: offer.promoTitleDe || '',
      promoTitleEn: offer.promoTitleEn || '',
      discountCode: offer.discountCode || '',
      validUntil: offer.validUntil || '',
      isActive: offer.isActive !== false,
      termsAr: offer.termsAr || '',
      termsDe: offer.termsDe || '',
      termsEn: offer.termsEn || ''
    });
    setShowModal(true);
  };

  const handleDeleteOffer = async (id) => {
    if (window.confirm(T('هل أنت متأكد من حذف هذا العرض؟'))) {
      if (await attempt(() => api.deleteOffer(id))) setOffers((prev) => prev.filter((o) => o.id !== id));
    }
  };

  const handleToggleStatus = async (id) => {
    if (await attempt(() => api.toggleOffer(id))) setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, isActive: !o.isActive } : o)));
  };

  const handleSaveOffer = async (e) => {
    e.preventDefault();
    const serviceInfo = DEFAULT_SERVICES_LIST.find((s) => s.id === formData.serviceId);
    const payload = {
      ...formData,
      discountPercent: Number(formData.discountPercent),
      serviceTitleAr: serviceInfo?.titleAr,
      serviceTitleDe: serviceInfo?.titleDe,
      serviceTitleEn: serviceInfo?.titleEn,
      basePrice: serviceInfo?.basePrice,
      icon: serviceInfo?.icon
    };

    const saved = await attempt(() => (editingOfferId ? api.updateOffer(editingOfferId, payload) : api.createOffer(payload)), T('انحفظ الخصم'));
    if (!saved) return;
    setOffers((prev) => (editingOfferId ? prev.map((o) => (o.id === editingOfferId ? saved : o)) : [saved, ...prev]));
    setShowModal(false);
  };

  const tTxt = {
    title: {
      ar: 'إدارة العروض والخصومات على الخدمات',
      de: 'Angebots- & Rabatt-Management',
      en: 'Offers & Discounts Management'
    },
    subtitle: {
      ar: 'إضافة وتعديل وحذف العروض الترويجية وخصومات الخدمات المعتمدة لصاحب الشركة',
      de: 'Aktionen, Rabattstaffeln und Service-Promotions flexibel anlegen und verwalten',
      en: 'Add, update, and remove promotional discounts and custom service pricing'
    },
    btnAdd: {
      ar: 'إضافة عرض جديد لخدمة',
      de: 'Neues Angebot anlegen',
      en: 'Create New Offer'
    },
    activeCount: {
      ar: 'العروض النشطة',
      de: 'Aktive Angebote',
      en: 'Active Offers'
    },
    noOffersTitle: {
      ar: 'لا توجد عروض أو خصومات نشطة حالياً',
      de: 'Derzeit sind keine Angebote hinterlegt',
      en: 'No active offers or discounts at the moment'
    },
    noOffersDesc: {
      ar: 'جميع المنتجات والخدمات تعمل حالياً بالأسعار الأساسية. يمكنك إضافة عرض مخصص لأي خدمة (مثل خصم للعملاء الجدد أو باقات دورية).',
      de: 'Alle Leistungen laufen aktuell zum Standardtarif. Sie können jederzeit gezielte Preisnachlässe oder Aktionen aktivieren.',
      en: 'All services are currently priced at standard rates. You can add targeted promotional discounts anytime.'
    },
    servicesOverview: {
      ar: 'قائمة خدمات الشركة والأسعار الأساسية',
      de: 'Leistungsübersicht & Basistarife',
      en: 'Services Overview & Base Rates'
    }
  };

  const getT = (key) => tTxt[key]?.[lang] || tTxt[key]?.ar || '';

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface-container-low/60 backdrop-blur-md p-6 rounded-3xl border border-outline-variant/30 shadow-md">
        <div>
          <h2 className="font-display-lg text-2xl font-black text-on-surface flex items-center gap-3">
            <span className="material-symbols-outlined text-amber-500 text-[28px]">local_offer</span>
            <span>{getT('title')}</span>
          </h2>
          <p className="text-xs text-on-surface-variant font-label-caps tracking-wider uppercase mt-1">
            {getT('subtitle')}
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-2xl bg-primary text-background font-black text-xs hover:brightness-110 shadow-lg flex items-center gap-2 cursor-pointer transition-all duration-300 transform hover:scale-[1.02]"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>{getT('btnAdd')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="frosted-glass-premium rounded-3xl p-5 border border-outline-variant/30 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
            <span className="material-symbols-outlined text-[24px]">percent</span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">
              {T('إجمالي العروض المسجلة')}
            </span>
            <span className="text-2xl font-black text-red-500">{offers.length}</span>
          </div>
        </div>

        <div className="frosted-glass-premium rounded-3xl p-5 border border-outline-variant/30 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 shrink-0">
            <span className="material-symbols-outlined text-[24px]">check_circle</span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">
              {T('العروض النشطة حالياً')}
            </span>
            <span className="text-2xl font-black text-red-500">
              {offers.filter(o => o.isActive).length}
            </span>
          </div>
        </div>

        <div className="frosted-glass-premium rounded-3xl p-5 border border-outline-variant/30 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary shrink-0">
            <span className="material-symbols-outlined text-[24px]">verified</span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">
              {T('الخدمات المتاحة للخصم')}
            </span>
            <span className="text-2xl font-black text-red-500">{DEFAULT_SERVICES_LIST.length}</span>
          </div>
        </div>
      </div>

      {offers.length === 0 ? (
        <div className="frosted-glass-premium rounded-3xl p-12 border border-outline-variant/30 text-center space-y-4 shadow-xl">
          <div className="w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-500">
            <span className="material-symbols-outlined text-[40px]">loyalty</span>
          </div>
          <h3 className="font-display-lg text-xl font-bold text-on-surface">
            {getT('noOffersTitle')}
          </h3>
          <p className="text-sm text-on-surface-variant max-w-lg mx-auto leading-relaxed">
            {getT('noOffersDesc')}
          </p>
          <div className="pt-2">
            <button
              onClick={handleOpenAdd}
              className="px-6 py-3 rounded-2xl bg-primary text-background font-bold text-xs hover:brightness-110 shadow-md inline-flex items-center gap-2 cursor-pointer transition-transform hover:scale-105"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>{getT('btnAdd')}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-on-surface font-label-caps tracking-wider uppercase flex items-center gap-2">
            <span className="material-symbols-outlined text-amber-500 text-[20px]">local_fire_department</span>
            <span>{T('العروض النشطة والمجدولة')}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {offers.map(offer => {
              const service = DEFAULT_SERVICES_LIST.find(s => s.id === offer.serviceId);
              const serviceTitle = lang === 'ar' ? (service?.titleAr || offer.serviceTitleAr) : (service?.titleDe || offer.serviceTitleDe);
              const promoTitle = lang === 'ar' ? offer.promoTitleAr : lang === 'en' ? (offer.promoTitleEn || offer.promoTitleDe) : offer.promoTitleDe;
              const terms = lang === 'ar' ? offer.termsAr : lang === 'en' ? (offer.termsEn || offer.termsDe) : offer.termsDe;

              return (
                <div
                  key={offer.id}
                  className={`frosted-glass-premium rounded-3xl p-6 border transition-all duration-300 flex flex-col justify-between shadow-xl relative overflow-hidden ${
                    offer.isActive
                      ? 'border-amber-500/40 hover:border-amber-500 shadow-amber-500/5'
                      : 'border-outline-variant/20 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase border flex items-center gap-1.5 bg-surface-container-highest">
                      <span className={`w-2 h-2 rounded-full ${offer.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                      <span>{offer.isActive ? (T('نشط')) : (T('معطل'))}</span>
                    </span>

                    <span className="px-3 py-1 rounded-full text-xs font-black bg-red-500/10 text-red-500 border border-red-500/30">
                      -{offer.discountPercent}%
                    </span>
                  </div>

                  <div className="space-y-3 flex-1">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-amber-500 shrink-0">
                        <span className="material-symbols-outlined text-[20px]">{service?.icon || 'cleaning_services'}</span>
                      </div>
                      <div>
                        <h4 className="font-display-lg text-sm font-bold text-on-surface line-clamp-1">
                          {serviceTitle}
                        </h4>
                        <span className="text-[11px] text-on-surface-variant font-mono">
                          {T('السعر الأساسي:')} <span className="font-bold text-on-surface">{service?.basePrice || '—'}</span>
                        </span>
                      </div>
                    </div>

                    <div className="bg-surface-container-highest/60 rounded-2xl p-3 border border-outline-variant/20 space-y-1.5">
                      <div className="font-bold text-xs text-primary flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-amber-500">campaign</span>
                        <span>{promoTitle}</span>
                      </div>
                      {terms && (
                        <p className="text-[11px] text-on-surface-variant leading-relaxed">
                          {terms}
                        </p>
                      )}
                      {offer.discountCode && (
                        <div className="text-[10px] font-mono text-on-surface-variant pt-1 border-t border-outline-variant/10 flex items-center justify-between">
                          <span>{T('كود الخصم:')}</span>
                          <span className="px-2 py-0.5 rounded bg-surface border border-outline-variant/30 font-bold text-primary">
                            {offer.discountCode}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-outline-variant/20 gap-2">
                    <button
                      onClick={() => handleToggleStatus(offer.id)}
                      className="px-3 py-1.5 rounded-xl bg-surface-container-highest hover:bg-primary/20 text-on-surface text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {offer.isActive ? 'pause_circle' : 'play_circle'}
                      </span>
                      <span>{offer.isActive ? (T('إيقاف مؤقت')) : (T('تفعيل'))}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(offer)}
                        className="w-8 h-8 rounded-xl bg-surface-container-highest hover:bg-primary/20 text-on-surface-variant hover:text-primary flex items-center justify-center transition-all cursor-pointer"
                        title={T('تعديل')}
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </button>

                      <button
                        onClick={() => handleDeleteOffer(offer.id)}
                        className="w-8 h-8 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition-all cursor-pointer"
                        title={T('حذف')}
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="frosted-glass-premium rounded-3xl p-6 border border-outline-variant/30 space-y-4 shadow-xl">
        <h3 className="font-display-lg text-lg font-bold text-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-amber-500">inventory_2</span>
          <span>{getT('servicesOverview')}</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {DEFAULT_SERVICES_LIST.map(service => {
            const hasActiveOffer = offers.find(o => o.serviceId === service.id && o.isActive);
            return (
              <div
                key={service.id}
                className="p-4 rounded-2xl bg-surface-container-highest/40 border border-outline-variant/20 flex items-center justify-between hover:bg-surface-container-highest/70 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-amber-500 shrink-0">
                    <span className="material-symbols-outlined text-[20px]">{service.icon}</span>
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-on-surface">
                      {lang === 'ar' ? service.titleAr : service.titleDe}
                    </h5>
                    <span className="text-[11px] font-mono text-on-surface-variant">
                      {T('يبدأ من')} <span className="font-bold text-red-500">{service.basePrice}</span>
                    </span>
                  </div>
                </div>

                <div>
                  {hasActiveOffer ? (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-red-500/10 text-red-500 border border-red-500/30 whitespace-nowrap">
                      -{hasActiveOffer.discountPercent}%
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingOfferId(null);
                        setFormData(prev => ({ ...prev, serviceId: service.id }));
                        setShowModal(true);
                      }}
                      className="text-[10px] font-bold text-primary hover:underline cursor-pointer whitespace-nowrap"
                    >
                      +{T('إضافة عرض')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
          <form
            onSubmit={handleSaveOffer}
            className="w-full max-w-lg frosted-glass-premium rounded-3xl p-6 sm:p-8 shadow-2xl border border-outline-variant/30 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-4">
              <h3 className="font-display-lg text-lg font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500">local_offer</span>
                <span>
                  {editingOfferId
                    ? (T('تعديل عرض الخدمة'))
                    : (T('إضافة عرض ترويجي جديد'))}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-xl bg-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-on-surface font-bold mb-1.5">
                  {T('اختر الخدمة المستهدفة بالعرض')}
                </label>
                <select
                  value={formData.serviceId}
                  onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30 bg-surface-container-highest"
                >
                  {DEFAULT_SERVICES_LIST.map(s => (
                    <option key={s.id} value={s.id} className="bg-surface text-on-surface">
                      {lang === 'ar' ? s.titleAr : s.titleDe} ({s.basePrice})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-on-surface font-bold mb-1.5">
                    {T('نسبة الخصم (%)')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    required
                    value={formData.discountPercent}
                    onChange={(e) => setFormData({ ...formData, discountPercent: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30"
                    placeholder="15"
                  />
                </div>

                <div>
                  <label className="block text-on-surface font-bold mb-1.5">
                    {T('كود الكوبون (اختياري)')}
                  </label>
                  <input
                    type="text"
                    value={formData.discountCode}
                    onChange={(e) => setFormData({ ...formData, discountCode: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30 uppercase font-mono"
                    placeholder="GLANZ2026"
                  />
                </div>
              </div>

              <div>
                <label className="block text-on-surface font-bold mb-1.5">
                  {T('عنوان العرض (عربي)')}
                </label>
                <input
                  type="text"
                  required
                  value={formData.promoTitleAr}
                  onChange={(e) => setFormData({ ...formData, promoTitleAr: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30 text-right"
                  placeholder={T('خصم خاص للعملاء الجدد - لفترة محدودة')}
                />
              </div>

              <div>
                <label className="block text-on-surface font-bold mb-1.5">
                  {T('عنوان العرض (ألماني)')}
                </label>
                <input
                  type="text"
                  required
                  value={formData.promoTitleDe}
                  onChange={(e) => setFormData({ ...formData, promoTitleDe: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30"
                  placeholder="Sonderaktion für Neukunden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-on-surface font-bold mb-1.5">
                    {T('صالح لغاية')}
                  </label>
                  <input
                    type="text"
                    value={formData.validUntil}
                    onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30"
                    placeholder="31.12.2026"
                  />
                </div>

                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="w-4 h-4 text-primary rounded border-outline-variant/30 focus:ring-primary"
                    />
                    <span className="font-bold text-on-surface">
                      {T('تفعيل العرض فورياً')}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/20">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-5 py-2.5 rounded-xl bg-surface-container-highest text-on-surface-variant font-bold text-xs cursor-pointer hover:bg-surface-container-highest/80"
              >
                {T('إلغاء')}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-primary text-background font-black text-xs hover:brightness-110 shadow-md cursor-pointer"
              >
                {T('حفظ ونشر العرض')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
