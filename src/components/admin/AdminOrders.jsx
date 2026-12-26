import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getAdminText } from '../../data/adminData';
import { T } from '../../app/lang';

export default function AdminOrders({ orders = [], onUpdateOrderStatus, onAddOrder, onDeleteOrder, crews = [] }) {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const isRtl = lang === 'ar';

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const tTxt = {
    title: {
      de: 'Auftragsverwaltung & Disposition',
      en: 'Bookings & Mission Dispatch',
      ar: 'إدارة الطلبات والمهام التنفيذية'
    },
    subtitle: {
      de: 'Echtzeit-Synchronisierung aller Buchungen & Statusaktualisierungen',
      en: 'Real-time synchronization of all bookings and live status updates',
      ar: 'تحديث وتتبع جميع طلبات العملاء وتعديل حالاتها فورياً'
    },
    newOrder: {
      de: 'Neuer Auftrag anlegen',
      en: 'Create New Booking',
      ar: 'إنشاء طلب جديد'
    },
    searchPlaceholder: {
      de: 'Suche nach ID, Kunde oder Team...',
      en: 'Search by ID, client, or crew...',
      ar: 'بحث برقم الطلب، العميل، أو الفريق...'
    },
    colId: {
      de: 'Auftrags-ID',
      en: 'Booking ID',
      ar: 'كود الطلب'
    },
    colClient: {
      de: 'Kunde & Objekt',
      en: 'Client & Property',
      ar: 'العميل والعقار'
    },
    colService: {
      de: 'Service & Fläche',
      en: 'Service & Area',
      ar: 'الخدمة والمساحة'
    },
    colSchedule: {
      de: 'Termin',
      en: 'Schedule',
      ar: 'الموعد المجدول'
    },
    colCrew: {
      de: 'Einsatzteam',
      en: 'Assigned Crew',
      ar: 'الفريق المعين'
    },
    colPrice: {
      de: 'Preis',
      en: 'Rate',
      ar: 'السعر'
    },
    colStatus: {
      de: 'Live Status',
      en: 'Live Status',
      ar: 'تحديث الحالة الفورية'
    },
    colAction: {
      de: 'Aktion',
      en: 'Action',
      ar: 'إجراءات'
    },
    detailsBtn: {
      de: 'Details',
      en: 'Details',
      ar: 'تفاصيل'
    },
    contact: {
      de: 'Kontakt',
      en: 'Contact Info',
      ar: 'البريد والهاتف'
    },
    address: {
      de: 'Adresse',
      en: 'Address',
      ar: 'العنوان'
    },
    teamVehicle: {
      de: 'Team & Fahrzeug',
      en: 'Crew & Vehicle',
      ar: 'الفريق والمركبة'
    },
    payment: {
      de: 'Zahlung',
      en: 'Payment Status',
      ar: 'المبلغ وحالة الدفع'
    },
    protocol: {
      de: 'Objekt-Hinweise & Vorgaben',
      en: 'Property Notes & Protocol',
      ar: 'ملاحظات العميل وبروتوكول المواد'
    },
    close: {
      de: 'Schließen',
      en: 'Close',
      ar: 'إغلاق'
    },
    modalNewTitle: {
      de: 'Neuen Vor-Ort-Auftrag erfassen',
      en: 'Register New On-Site Booking',
      ar: 'إنشاء وتعيين طلب فندقي جديد'
    },
    clientName: {
      de: 'Kundenname',
      en: 'Client Name',
      ar: 'اسم العميل'
    },
    phone: {
      de: 'Telefonnummer',
      en: 'Phone Number',
      ar: 'الهاتف'
    },
    area: {
      de: 'Fläche (m²)',
      en: 'Area (m²)',
      ar: 'المساحة (م²)'
    },
    price: {
      de: 'Honorar (€)',
      en: 'Rate (€)',
      ar: 'السعر المقدر'
    },
    assignedTeam: {
      de: 'Zuständiges Team',
      en: 'Assigned Crew',
      ar: 'تعيين الفريق الميداني'
    },
    cancel: {
      de: 'Abbrechen',
      en: 'Cancel',
      ar: 'إلغاء'
    },
    confirmBooking: {
      de: 'Auftrag Bestätigen',
      en: 'Confirm Booking',
      ar: 'حفظ وتثبيت الطلب'
    }
  };
  const getT = (k) => tTxt[k]?.[lang] || tTxt[k]?.de;

  const statusLabels = {
    pending: { de: 'Wartend', en: 'Pending', ar: 'قيد المراجعة' },
    confirmed: { de: 'Bestätigt', en: 'Confirmed', ar: 'مؤكد' },
    inprogress: { de: 'In Ausführung', en: 'In Progress', ar: 'جاري التنفيذ' },
    completed: { de: 'Abgeschlossen', en: 'Completed', ar: 'مكتمل' },
    cancelled: { de: 'Storniert', en: 'Cancelled', ar: 'ملغي' }
  };

  const filterTabs = [
    { id: 'all', labelDe: 'Alle', labelEn: 'All', labelAr: 'الكل' },
    { id: 'pending', labelDe: 'Wartend', labelEn: 'Pending', labelAr: 'قيد المراجعة' },
    { id: 'confirmed', labelDe: 'Bestätigt', labelEn: 'Confirmed', labelAr: 'مؤكد' },
    { id: 'inprogress', labelDe: 'In Ausführung', labelEn: 'In Progress', labelAr: 'جاري التنفيذ' },
    { id: 'completed', labelDe: 'Abgeschlossen', labelEn: 'Completed', labelAr: 'مكتمل' }
  ];

  const [newOrderForm, setNewOrderForm] = useState({
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    serviceTitleDe: 'Fenster- & Glasreinigung',
    serviceTitleEn: 'Window & Glass Cleaning',
    serviceTitleAr: 'تنظيف النوافذ والواجهات الزجاجية',
    area: '150 m²',
    propertyType: 'Gewerbe / Privat',
    price: '€350',
    crew: crews[0]?.names || '',
    scheduledTimeDe: 'Morgen, 10:00 CET',
    scheduledTimeEn: 'Tomorrow, 10:00 AM CET',
    scheduledTimeAr: 'غداً، الساعة 10:00 صباحاً',
    notesDe: '',
    notesEn: '',
    notesAr: ''
  });

  const filteredOrders = orders.filter(ord => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = 
      (ord.orderCode || ord.id || '').toLowerCase().includes(q) ||
      (ord.clientName || '').toLowerCase().includes(q) ||
      (ord.crew || '').toLowerCase().includes(q);
    const matchesFilter = filterStatus === 'all' || ord.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleStatusChange = (orderId, newStatus) => {
    onUpdateOrderStatus(orderId, newStatus);
  };

  const handleCreateOrder = (e) => {
    e.preventDefault();
    if (!newOrderForm.clientName) return;

    const newId = `GK-${Math.floor(10000 + Math.random() * 90000)}-BZ`;
    const created = {
      id: newId,
      ...newOrderForm,
      status: 'confirmed',
      paymentStatus: 'pending',
      paymentMethod: 'Invoice'
    };

    onAddOrder(created);
    setShowAddModal(false);
    setNewOrderForm({
      clientName: '',
      clientPhone: '',
      clientEmail: '',
      serviceTitleDe: 'Window & Glass Architecture',
      serviceTitleEn: 'Window & Glass Architecture',
      serviceTitleAr: 'تنظيف الواجهات والأسطح الزجاجية البانورامية',
      area: '150 m²',
      propertyType: 'Penthouse Sanctuary',
      price: '€350',
      crew: crews[0]?.names || (T('قيد التعيين')),
      scheduledTimeDe: 'Morgen, 10:00 CET',
      scheduledTimeEn: 'Tomorrow, 10:00 AM CET',
      scheduledTimeAr: 'غداً، الساعة 10:00 صباحاً',
      notesDe: '',
      notesEn: '',
      notesAr: ''
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-display-lg text-2xl font-black text-on-surface flex items-center gap-3">
            <span className="material-symbols-outlined text-amber-500 text-[28px]">receipt_long</span>
            <span>{getT('title')}</span>
          </h2>
          <p className="text-xs text-on-surface-variant font-label-caps tracking-wider uppercase mt-1">
            {getT('subtitle')}
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 rounded-xl bg-primary text-background font-label-caps text-xs font-black tracking-wider hover:brightness-110 shadow-md flex items-center gap-2 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>{getT('newOrder')}</span>
        </button>
      </div>

      <div className="frosted-glass-premium rounded-2xl p-4 border border-outline-variant/30 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="w-full md:w-80 relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={getT('searchPlaceholder')}
            className="w-full pl-9 pr-4 py-2 rounded-xl frosted-input text-xs text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-1 focus:ring-primary border border-outline-variant/30"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {filterTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterStatus === tab.id
                  ? 'bg-primary text-background shadow-sm'
                  : 'bg-surface-container-highest/40 hover:bg-surface-container-highest text-on-surface-variant'
              }`}
            >
              {lang === 'ar' ? tab.labelAr : lang === 'en' ? tab.labelEn : tab.labelDe}
            </button>
          ))}
        </div>
      </div>

      <div className="frosted-glass-premium rounded-3xl border border-outline-variant/30 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left rtl:text-right text-xs">
            <thead className="bg-surface-container-highest/60 text-on-surface-variant uppercase font-label-caps text-[10px] tracking-wider border-b border-outline-variant/20">
              <tr>
                <th className="py-4 px-5">{getT('colId')}</th>
                <th className="py-4 px-5">{getT('colClient')}</th>
                <th className="py-4 px-5">{getT('colService')}</th>
                <th className="py-4 px-5">{getT('colSchedule')}</th>
                <th className="py-4 px-5">{getT('colCrew')}</th>
                <th className="py-4 px-5">{getT('colPrice')}</th>
                <th className="py-4 px-5">{getT('colStatus')}</th>
                <th className="py-4 px-5 text-right rtl:text-left">{getT('colAction')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/15 text-on-surface">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 px-5 text-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[36px] text-amber-500 block mb-2">inbox</span>
                    <span className="font-bold block text-sm text-on-surface">
                      {T('لا توجد طلبات مسجلة حالياً (0)')}
                    </span>
                  </td>
                </tr>
              ) : filteredOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-primary/5 transition-colors">
                  <td className="py-4 px-5 font-mono font-black text-primary">
                    {ord.orderCode || ord.id}
                  </td>

                  <td className="py-4 px-5">
                    <div className="font-bold text-on-surface">{ord.clientName}</div>
                    <div className="text-[10px] text-on-surface-variant">{ord.propertyType}</div>
                  </td>

                  <td className="py-4 px-5">
                    <div className="font-semibold text-on-surface line-clamp-1 max-w-[200px]">
                      {getAdminText(ord, 'serviceTitle', lang)}
                    </div>
                    <div className="text-[10px] text-on-surface-variant">{ord.area}</div>
                  </td>

                  <td className="py-4 px-5 whitespace-nowrap text-on-surface-variant">
                    {getAdminText(ord, 'scheduledTime', lang)}
                  </td>

                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[15px] text-amber-500">group</span>
                      <span className="font-medium text-xs">{ord.crew}</span>
                    </div>
                  </td>

                  <td className="py-4 px-5 font-black text-red-500 text-sm whitespace-nowrap">
                    {ord.price}
                  </td>

                  <td className="py-4 px-5 whitespace-nowrap">
                    <select
                      value={ord.status}
                      onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                      className={`text-[11px] font-bold py-1 px-2.5 rounded-lg border focus:outline-none transition-all cursor-pointer ${
                        ord.status === 'enroute'
                          ? 'bg-red-500/10 text-red-500 border-red-500/40'
                          : ord.status === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/40'
                          : ord.status === 'inprogress'
                          ? 'bg-sky-500/10 text-sky-500 border-sky-500/40'
                          : ord.status === 'pending'
                          ? 'bg-amber-500/10 text-amber-500 border-amber-500/40'
                          : 'bg-surface-container-highest text-on-surface border-outline-variant/40'
                      }`}
                    >
                      {Object.entries(statusLabels).map(([val, labels]) => (
                        <option key={val} value={val} className="bg-surface text-on-surface">
                          {labels[lang] || labels.de}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="py-4 px-5 text-right rtl:text-left whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedOrder(ord)}
                        className="px-2.5 py-1 rounded-lg bg-surface-container-highest/60 hover:bg-primary/20 text-on-surface-variant hover:text-primary transition-all text-xs font-bold cursor-pointer"
                      >
                        {getT('detailsBtn')}
                      </button>
                      {onDeleteOrder && (
                        <button
                          onClick={() => onDeleteOrder(ord.id)}
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-all cursor-pointer"
                          title={T('حذف')}
                        >
                          <span className="material-symbols-outlined text-[15px]">delete</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-xl frosted-glass-premium rounded-3xl p-6 sm:p-8 shadow-2xl border border-outline-variant/30 space-y-5">
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-4">
              <div>
                <span className="font-mono text-xs font-black text-primary px-2 py-0.5 rounded bg-primary/10">
                  {selectedOrder.id}
                </span>
                <h3 className="font-display-lg text-xl font-bold text-on-surface mt-1">
                  {selectedOrder.clientName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-xl bg-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-on-surface-variant opacity-70 block">{getT('contact')}:</span>
                <p className="font-bold text-on-surface">{selectedOrder.clientEmail}</p>
                <p className="font-mono text-on-surface-variant">{selectedOrder.clientPhone}</p>
              </div>
              <div>
                <span className="text-on-surface-variant opacity-70 block">{getT('address')}:</span>
                <p className="font-bold text-on-surface">{selectedOrder.address}</p>
              </div>
              <div>
                <span className="text-on-surface-variant opacity-70 block">{getT('teamVehicle')}:</span>
                <p className="font-bold text-primary">{selectedOrder.crew}</p>
                <p className="text-on-surface-variant">{selectedOrder.vehicle}</p>
              </div>
              <div>
                <span className="text-on-surface-variant opacity-70 block">{getT('payment')}:</span>
                <p className="text-base font-black text-red-500">{selectedOrder.price}</p>
                <span className="text-emerald-500 font-bold uppercase">{selectedOrder.paymentStatus}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-surface-container-highest/40 border border-outline-variant/20">
              <span className="text-xs font-bold text-amber-500 flex items-center gap-1.5 mb-1">
                <span className="material-symbols-outlined text-[16px]">info</span>
                {getT('protocol')}
              </span>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {getAdminText(selectedOrder, 'notes', lang)}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-5 py-2 rounded-xl bg-primary text-background font-bold text-xs hover:brightness-110 cursor-pointer"
              >
                {getT('close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
          <form 
            onSubmit={handleCreateOrder}
            className="w-full max-w-lg frosted-glass-premium rounded-3xl p-6 sm:p-8 shadow-2xl border border-outline-variant/30 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <h3 className="font-display-lg text-lg font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500">add_task</span>
                <span>{getT('modalNewTitle')}</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-xl bg-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-on-surface-variant mb-1 font-bold">{getT('clientName')}</label>
                <input
                  type="text"
                  required
                  value={newOrderForm.clientName}
                  onChange={(e) => setNewOrderForm({...newOrderForm, clientName: e.target.value})}
                  placeholder="Dr. Maximilian von Berg"
                  className="w-full px-3 py-2 rounded-xl frosted-input text-on-surface border border-outline-variant/30"
                />
              </div>

              <div>
                <label className="block text-on-surface-variant mb-1 font-bold">{getT('phone')}</label>
                <input
                  type="text"
                  value={newOrderForm.clientPhone}
                  onChange={(e) => setNewOrderForm({...newOrderForm, clientPhone: e.target.value})}
                  placeholder="+49 170 1234567"
                  className="w-full px-3 py-2 rounded-xl frosted-input text-on-surface border border-outline-variant/30"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="order-email" className="block text-on-surface-variant mb-1 font-bold">{T('الإيميل')} *</label>
                <input
                  id="order-email"
                  type="email"
                  required
                  pattern="[^\s@]+@[^\s@]+\.[A-Za-z]{2,}"
                  dir="ltr"
                  value={newOrderForm.clientEmail}
                  onChange={(e) => setNewOrderForm({...newOrderForm, clientEmail: e.target.value})}
                  placeholder="kunde@beispiel.de"
                  className="w-full px-3 py-2 rounded-xl frosted-input text-on-surface border border-outline-variant/30"
                />
              </div>

              <div>
                <label className="block text-on-surface-variant mb-1 font-bold">{getT('area')}</label>
                <input
                  type="text"
                  value={newOrderForm.area}
                  onChange={(e) => setNewOrderForm({...newOrderForm, area: e.target.value})}
                  placeholder="180 m²"
                  className="w-full px-3 py-2 rounded-xl frosted-input text-on-surface border border-outline-variant/30"
                />
              </div>

              <div>
                <label className="block text-on-surface-variant mb-1 font-bold">{getT('price')}</label>
                <input
                  type="text"
                  value={newOrderForm.price}
                  onChange={(e) => setNewOrderForm({...newOrderForm, price: e.target.value})}
                  placeholder="€420"
                  className="w-full px-3 py-2 rounded-xl frosted-input text-red-500 font-bold border border-outline-variant/30"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-on-surface-variant mb-1 font-bold">{getT('assignedTeam')}</label>
                <select
                  value={newOrderForm.crew}
                  onChange={(e) => setNewOrderForm({...newOrderForm, crew: e.target.value})}
                  className="w-full px-3 py-2 rounded-xl frosted-input text-on-surface border border-outline-variant/30"
                >
                  {crews.length === 0 ? (
                    <option value={T('قيد التعيين')} className="bg-surface text-on-surface">
                      {T('لا يوجد عمال مسجلين بعد (قيد التعيين)')}
                    </option>
                  ) : (
                    crews.map(c => (
                      <option key={c.id} value={c.names} className="bg-surface text-on-surface">
                        {c.names} ({c.teamName})
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-outline-variant/20">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl bg-surface-container-highest text-on-surface-variant font-bold text-xs cursor-pointer"
              >
                {getT('cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-primary text-background font-black text-xs hover:brightness-110 shadow-md cursor-pointer"
              >
                {getT('confirmBooking')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}