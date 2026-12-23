import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getAdminText } from '../../data/adminData';
import { T } from '../../app/lang';

const ROLES = [
  { roleDe: 'Fachkraft für Gebäudereinigung & Unterhaltspflege', roleEn: 'Building Cleaning & Maintenance Specialist', roleAr: 'فني متخصص في تنظيف المباني والمنشآت' },
  { roleDe: 'Spezialist für Glas- & Fassadenreinigung', roleEn: 'Glass & Facade Cleaning Specialist', roleAr: 'أخصائي تنظيف النوافذ والواجهات الزجاجية' },
  { roleDe: 'Fachkraft für Büro- & Gewerbereinigung', roleEn: 'Office & Commercial Cleaning Specialist', roleAr: 'متخصص في تنظيف المكاتب والشركات' },
  { roleDe: 'Spezialist für Grund- & Tiefenreinigung', roleEn: 'Deep Cleaning Specialist', roleAr: 'خبير التنظيف العميق والعناية بالأرضيات' }
];

export default function AdminWorkers({ crews = [], onUpdateCrewStatus, onAddCrew, onDeleteCrew, onResetSampleCrews }) {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const isRtl = lang === 'ar';

  const [filterStatus, setFilterStatus] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCrew, setNewCrew] = useState({
    names: '',
    teamName: '',
    roleDe: 'Fachkraft für Gebäudereinigung & Unterhaltspflege',
    roleEn: 'Building Cleaning & Maintenance Specialist',
    roleAr: 'فني متخصص في تنظيف المباني والمنشآت',
    phone: '+49 170 0000000',
    vehicle: 'Mercedes Vito #BZ-GK-101',
    status: 'available',
    rating: 5.0,
    completedJobs: 0,
    todayHours: '08:00 - 17:00'
  });

  const tTxt = {
    title: {
      de: 'Einsatzpersonal & Fachkräfte-Disposition',
      en: 'Crews & Field Specialists Dispatch',
      ar: 'إدارة الكوادر وفريق العمل (العمال)'
    },
    subtitle: {
      de: 'Mitarbeiter manuell anlegen, Teams zusammenstellen und Fahrzeuge zuweisen',
      en: 'Register staff, form teams, and assign vehicles manually',
      ar: 'إضافة الكوادر يدوياً، متابعة حالتهم، توزيعهم على المركبات، أو حذفهم'
    },
    newCrewBtn: {
      de: 'Neuen Mitarbeiter / Team anlegen',
      en: 'Add Worker / Team',
      ar: 'إضافة عامل / طاقم جديد'
    },
    zeroWorkersTitle: {
      de: 'Derzeit sind keine Mitarbeiter registriert (Anzahl: 0)',
      en: 'No staff currently registered (Count: 0)',
      ar: 'لا يوجد عمال مسجلون حالياً (العدد: 0)'
    },
    zeroWorkersDesc: {
      de: 'Die Mitarbeiterliste wurde für Sie zurückgesetzt. Der Geschäftsführer kann nun das tatsächliche Personal mit Namen, Telefonnummer und Fahrzeugzuweisung erfassen.',
      en: 'The staff list is set to zero. The business owner can now manually add active personnel with names, phones, and vehicle assignments.',
      ar: 'أضف أسماء العمال وأرقام هواتفهم من الزر تحت.'
    },
    vehicle: {
      de: 'Fahrzeug',
      en: 'Vehicle',
      ar: 'المركبة'
    },
    completed: {
      de: 'Erledigte Einsätze',
      en: 'Completed Missions',
      ar: 'المهام المنجزة'
    },
    missionsWord: {
      de: 'Einsätze',
      en: 'Missions',
      ar: 'مهمة'
    },
    hours: {
      de: 'Dienstzeit',
      en: 'Shift Hours',
      ar: 'ساعات العمل'
    },
    directPhone: {
      de: 'Telefon / Mobil',
      en: 'Phone',
      ar: 'رقم الهاتف'
    },
    radioCall: {
      de: 'Anrufen',
      en: 'Call',
      ar: 'اتصال'
    },
    deleteConfirm: {
      de: 'Möchten Sie diesen Mitarbeiter / dieses Team wirklich entfernen?',
      en: 'Are you sure you want to remove this worker / team?',
      ar: 'هل أنت متأكد من حذف هذا العامل / الفريق من النظام؟'
    },
    modalTitle: {
      de: 'Neuen Mitarbeiter / Team registrieren',
      en: 'Register Worker / Crew',
      ar: 'تسجيل عامل أو طاقم عمل جديد'
    },
    names: {
      de: 'Name des Mitarbeiters / Teams',
      en: 'Worker / Crew Names',
      ar: 'اسم العامل (أو أسماء الطاقم)'
    },
    teamName: {
      de: 'Team-Code / Bezeichnung',
      en: 'Team Code / Label',
      ar: 'كود أو تصنيف الفريق'
    },
    assignedVehicle: {
      de: 'Zugewiesenes Fahrzeug',
      en: 'Assigned Vehicle',
      ar: 'المركبة المعينة'
    },
    dutyPhone: {
      de: 'Mobilnummer',
      en: 'Phone Number',
      ar: 'رقم الجوال'
    },
    roleLabel: {
      de: 'Fachbereich / Spezialisierung',
      en: 'Specialty / Role',
      ar: 'التخصص والمهام'
    },
    cancel: {
      de: 'Abbrechen',
      en: 'Cancel',
      ar: 'إلغاء'
    },
    register: {
      de: 'Mitarbeiter Speichern',
      en: 'Save Worker',
      ar: 'حفظ العامل'
    }
  };

  const getT = (k) => tTxt[k]?.[lang] || tTxt[k]?.ar || '';

  const filterTabs = [
    { id: 'all', labelDe: 'Alle Teams', labelEn: 'All Staff', labelAr: 'جميع العمال' },
    { id: 'available', labelDe: 'Verfügbar', labelEn: 'Available', labelAr: 'متاح للخدمة' },
    { id: 'in_mission', labelDe: 'Im Einsatz vor Ort', labelEn: 'On Site', labelAr: 'في موقع العمل' },
    { id: 'off_duty', labelDe: 'Außer Dienst / Urlaub', labelEn: 'Off Duty / Vacation', labelAr: 'إجازة / غير متاح' }
  ];

  const statusOptions = {
    available: { de: 'Verfügbar', en: 'Available', ar: 'متاح للخدمة' },
    in_mission: { de: 'Im Einsatz vor Ort', en: 'On Site', ar: 'في موقع العمل' },
    off_duty: { de: 'Außer Dienst / Urlaub', en: 'Off Duty', ar: 'إجازة / خارج الدوام' }
  };

  const filteredCrews = (crews || []).filter(c => {
    if (filterStatus === 'all') return true;
    return c.status === filterStatus;
  });

  const handleCreateCrew = (e) => {
    e.preventDefault();
    if (!newCrew.names.trim()) return;

    const created = {
      id: `crew-${Date.now()}`,
      names: newCrew.names.trim(),
      teamName: newCrew.teamName.trim() || 'Team A',
      roleDe: newCrew.roleDe,
      roleEn: newCrew.roleEn,
      roleAr: newCrew.roleAr,
      phone: newCrew.phone.trim() || '+49 170 0000000',
      vehicle: newCrew.vehicle.trim() || 'Mercedes Vito',
      status: newCrew.status,
      rating: 5.0,
      completedJobs: Number(newCrew.completedJobs) || 0,
      todayHours: newCrew.todayHours || '08:00 - 17:00',
      avatar: '/specialist.jpg',
      certs: ['Fachkunde Gebäudereinigung', 'Sicherheit & Hygiene'],
      locationDe: 'Atelier Bautzen • Sofort einsatzbereit',
      locationEn: 'Atelier Bautzen • Ready',
      locationAr: 'مقر باوتسن • جاهز للعمل'
    };

    onAddCrew(created);
    setShowAddModal(false);
    setNewCrew({
      names: '',
      teamName: '',
      roleDe: 'Fachkraft für Gebäudereinigung & Unterhaltspflege',
      roleEn: 'Building Cleaning & Maintenance Specialist',
      roleAr: 'فني متخصص في تنظيف المباني والمنشآت',
      phone: '+49 170 0000000',
      vehicle: 'Mercedes Vito #BZ-GK-101',
      status: 'available',
      rating: 5.0,
      completedJobs: 0,
      todayHours: '08:00 - 17:00'
    });
  };

  const handleDelete = (crewId) => {
    if (window.confirm(getT('deleteConfirm'))) {
      if (onDeleteCrew) {
        onDeleteCrew(crewId);
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface-container-low/60 backdrop-blur-md p-6 rounded-3xl border border-outline-variant/30 shadow-md">
        <div>
          <h2 className="font-display-lg text-2xl font-black text-on-surface flex items-center gap-3">
            <span className="material-symbols-outlined text-amber-500 text-[28px]">engineering</span>
            <span>{getT('title')}</span>
          </h2>
          <p className="text-xs text-on-surface-variant font-label-caps tracking-wider uppercase mt-1">
            {getT('subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 rounded-2xl bg-primary text-background font-label-caps text-xs font-black tracking-wider hover:brightness-110 shadow-lg flex items-center gap-2 transition-all cursor-pointer transform hover:scale-[1.02]"
          >
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            <span>{getT('newCrewBtn')}</span>
          </button>
        </div>
      </div>

      <div className="frosted-glass-premium rounded-2xl p-3 border border-outline-variant/30 flex flex-wrap gap-2 items-center justify-between">
        <div className="flex flex-wrap gap-2 items-center">
          {filterTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filterStatus === tab.id
                  ? 'bg-primary text-background shadow-sm'
                  : 'bg-surface-container-highest/40 hover:bg-surface-container-highest text-on-surface-variant'
              }`}
            >
              {lang === 'ar' ? tab.labelAr : lang === 'en' ? tab.labelEn : tab.labelDe}
            </button>
          ))}
        </div>

        <div className="text-xs font-mono font-bold text-on-surface-variant px-2">
          {T('إجمالي العمال:')}{' '}
          <span className="text-red-500 font-black text-sm">{crews.length}</span>
        </div>
      </div>

      {crews.length === 0 ? (
        <div className="frosted-glass-premium rounded-3xl p-12 border border-outline-variant/30 text-center space-y-4 shadow-xl">
          <div className="w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-500">
            <span className="material-symbols-outlined text-[42px]">badge</span>
          </div>
          <h3 className="font-display-lg text-xl font-bold text-on-surface">
            {getT('zeroWorkersTitle')}
          </h3>
          <p className="text-sm text-on-surface-variant max-w-lg mx-auto leading-relaxed">
            {getT('zeroWorkersDesc')}
          </p>
          <div className="pt-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-3 rounded-2xl bg-primary text-background font-bold text-xs hover:brightness-110 shadow-md inline-flex items-center gap-2 cursor-pointer transition-transform hover:scale-105"
            >
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              <span>{getT('newCrewBtn')}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCrews.map((crew) => (
            <div
              key={crew.id}
              className="frosted-glass-premium rounded-3xl p-6 border border-outline-variant/30 shadow-xl space-y-5 hover:border-primary/40 transition-all relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-primary/30 shrink-0 bg-surface-container-high">
                    <img
                      src={crew.avatar || '/specialist.jpg'}
                      alt={crew.names}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-black text-primary px-2 py-0.5 rounded bg-primary/10">
                        {crew.teamName || 'Team'}
                      </span>
                      <div className="flex items-center text-amber-500 text-xs font-bold">
                        <span className="material-symbols-outlined text-[14px]">star</span>
                        <span>{crew.rating || '5.0'}</span>
                      </div>
                    </div>
                    <h3 className="font-display-lg text-base font-bold text-on-surface mt-0.5">
                      {crew.names}
                    </h3>
                    <p className="text-[11px] text-on-surface-variant line-clamp-1">
                      {getAdminText(crew, 'role', lang) || crew.roleAr || crew.roleDe}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={crew.status}
                    onChange={(e) => onUpdateCrewStatus(crew.id, e.target.value)}
                    className={`text-[11px] font-bold py-1 px-2 rounded-xl border focus:outline-none cursor-pointer ${
                      crew.status === 'enroute'
                        ? 'bg-red-500/10 text-red-500 border-red-500/40'
                        : crew.status === 'in_mission'
                        ? 'bg-sky-500/10 text-sky-500 border-sky-500/40'
                        : crew.status === 'available'
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/40'
                        : 'bg-surface-container-highest text-on-surface-variant border-outline-variant/30'
                    }`}
                  >
                    {Object.entries(statusOptions).map(([key, opt]) => (
                      <option key={key} value={key} className="bg-surface text-on-surface">
                        {opt[lang] || opt.de}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handleDelete(crew.id)}
                    className="w-8 h-8 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition-all cursor-pointer"
                    title={T('حذف العامل')}
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs p-3.5 rounded-2xl bg-surface-container-highest/40 border border-outline-variant/20">
                <div>
                  <span className="text-on-surface-variant text-[10px] block uppercase font-label-caps">{getT('vehicle')}</span>
                  <p className="font-bold text-on-surface truncate">{crew.vehicle || '—'}</p>
                </div>
                <div>
                  <span className="text-on-surface-variant text-[10px] block uppercase font-label-caps">{getT('completed')}</span>
                  <p className="font-black text-red-500">{crew.completedJobs || 0} {getT('missionsWord')}</p>
                </div>
                <div>
                  <span className="text-on-surface-variant text-[10px] block uppercase font-label-caps">{getT('hours')}</span>
                  <p className="font-medium text-on-surface">{crew.todayHours || '08:00 - 17:00'}</p>
                </div>
                <div>
                  <span className="text-on-surface-variant text-[10px] block uppercase font-label-caps">{getT('directPhone')}</span>
                  <p className="font-mono text-primary truncate">{crew.phone || '—'}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(crew.certs || ['Fachkunde Gebäudereinigung', 'Hygiene-Standard']).map((cert, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-bold flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[12px]">verified</span>
                    <span>{cert}</span>
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs text-on-surface-variant pt-2 border-t border-outline-variant/20">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px] text-amber-500">location_on</span>
                  <span>{getAdminText(crew, 'location', lang) || crew.locationAr || crew.locationDe || T('مقر باوتسن')}</span>
                </span>
                <a
                  href={`tel:${crew.phone}`}
                  className="text-primary font-bold hover:underline flex items-center gap-1 text-[11px]"
                >
                  <span className="material-symbols-outlined text-[14px]">call</span>
                  <span>{getT('radioCall')}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
          <form 
            onSubmit={handleCreateCrew}
            className="w-full max-w-md frosted-glass-premium rounded-3xl p-6 sm:p-7 shadow-2xl border border-outline-variant/30 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <h3 className="font-display-lg text-lg font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500">badge</span>
                <span>{getT('modalTitle')}</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-xl bg-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-on-surface font-bold mb-1">{getT('names')}</label>
                <input
                  type="text"
                  required
                  value={newCrew.names}
                  onChange={(e) => setNewCrew({ ...newCrew, names: e.target.value })}
                  placeholder={T('مثلاً: أحمد خليل أو Stefan Müller')}
                  className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-on-surface font-bold mb-1">{getT('teamName')}</label>
                  <input
                    type="text"
                    value={newCrew.teamName}
                    onChange={(e) => setNewCrew({ ...newCrew, teamName: e.target.value })}
                    placeholder="Team Alpha"
                    className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30"
                  />
                </div>

                <div>
                  <label className="block text-on-surface font-bold mb-1">{getT('dutyPhone')}</label>
                  <input
                    type="text"
                    value={newCrew.phone}
                    onChange={(e) => setNewCrew({ ...newCrew, phone: e.target.value })}
                    placeholder="+49 170 1234567"
                    className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-on-surface font-bold mb-1">{getT('assignedVehicle')}</label>
                <input
                  type="text"
                  value={newCrew.vehicle}
                  onChange={(e) => setNewCrew({ ...newCrew, vehicle: e.target.value })}
                  placeholder="Mercedes Vito #BZ-GK-101"
                  className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30"
                />
              </div>

              <div>
                <label className="block text-on-surface font-bold mb-1">{getT('roleLabel')}</label>
                <select
                  value={newCrew.roleDe}
                  onChange={(e) => setNewCrew({ ...newCrew, ...ROLES.find((r) => r.roleDe === e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30 bg-surface-container-highest"
                >
                  {ROLES.map((r) => <option key={r.roleDe} value={r.roleDe}>{getAdminText(r, 'role', lang)}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-on-surface font-bold mb-1">{getT('hours')}</label>
                  <input
                    type="text"
                    value={newCrew.todayHours}
                    onChange={(e) => setNewCrew({ ...newCrew, todayHours: e.target.value })}
                    placeholder="08:00 - 17:00"
                    className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30"
                  />
                </div>

                <div>
                  <label className="block text-on-surface font-bold mb-1">{T('الحالة المبدئية')}</label>
                  <select
                    value={newCrew.status}
                    onChange={(e) => setNewCrew({ ...newCrew, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl frosted-input text-on-surface border border-outline-variant/30 bg-surface-container-highest"
                  >
                    <option value="available">{T('متاح للخدمة بالمقر')}</option>
                    <option value="enroute">{T('في الطريق لمهمة')}</option>
                    <option value="in_mission">{T('في موقع العمل')}</option>
                    <option value="off_duty">{T('خارج أوقات العمل')}</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-outline-variant/20">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2.5 rounded-xl bg-surface-container-highest text-on-surface-variant font-bold text-xs cursor-pointer hover:bg-surface-container-highest/80"
              >
                {getT('cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-primary text-background font-black text-xs hover:brightness-110 shadow-md cursor-pointer"
              >
                {getT('register')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
