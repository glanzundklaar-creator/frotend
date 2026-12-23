import { T } from './lang';

export const eur = (n) => `${(Number(n) || 0).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
export const qty = (n) => (Number(n) || 0).toLocaleString('de-DE', { maximumFractionDigits: 2 });
export const dmy = (s) => (s ? s.slice(0, 10).split('-').reverse().join('.') : '');

const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());
export const stamp = (v) => {
  if (!v) return '';
  const d = new Date(v);
  return `${dmy(iso(d))} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// Accepts "12,5" as well as digits typed on an Arabic keyboard.
export const latinDigits = (v) => String(v ?? '').replace(/[٠-٩۰-۹]/g, (c) => c.charCodeAt(0) & 15).replace(/٫/g, ',');
// "1.200" is one thousand two hundred, as written in Germany.
export const toNum = (v) => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  const s = latinDigits(v).trim();
  const n = parseFloat((/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s) ? s.replace(/\./g, '') : s).replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

export const MONTHS = [T('كانون الثاني'), T('شباط'), T('آذار'), T('نيسان'), T('أيار'), T('حزيران'), T('تموز'), T('آب'), T('أيلول'), T('تشرين الأول'), T('تشرين الثاني'), T('كانون الأول')];
export const monthName = (m) => `${MONTHS[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`;

export const STATUS = {
  draft: [T('محفوظ، ما انبعت'), 'mute'],
  sent: [T('بانتظار الزبون'), 'blue'],
  change_requested: [T('طلب تعديل'), 'gold'],
  accepted: [T('مقبول'), 'green'],
  withdrawn: [T('ألغاه الزبون'), 'red'],
  archived: [T('بالأرشيف'), 'mute'],
  open: [T('بانتظار الدفع'), 'blue'],
  overdue: [T('متأخرة'), 'red'],
  paid: [T('مدفوعة'), 'green'],
  cancelled: [T('ملغاة'), 'mute'],
  active: [T('شغّال'), 'green'],
  ended: [T('منتهي'), 'mute'],
  done: [T('مسجّل'), 'mute']
};
export const DEVICE = { ipad: T('آيباد'), tablet: T('تابلت'), phone: T('هاتف'), laptop: T('لابتوب') };

export const invoiceState = (v) => (v.cancelledAt ? 'cancelled' : v.type === 'storno' ? 'done' : v.paidAt ? 'paid' : v.dueDate < today() ? 'overdue' : 'open');
export const who = (c) => [c.company, c.name].filter(Boolean).join(' · ');

export const buzz = (ms = 8) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // not available on this device
  }
};
