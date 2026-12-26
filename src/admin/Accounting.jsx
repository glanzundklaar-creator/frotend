import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, FileSpreadsheet, Minus, Plus, Trash2 } from 'lucide-react';
import { MONTHS, dmy, eur, latinDigits, stamp, toNum, today } from '../app/format';
import { Badge, Btn, Empty, Field, Loading, Num, Problem, Sheet, Text, ask, attempt, useLoad } from '../app/ui';
import { T } from '../app/lang';

const KIND = { angebot: T('عرض'), invoice: T('فاتورة'), storno: T('إلغاء فاتورة'), contract: T('عقد'), income: T('دخل ثاني'), expense: T('مصروف') };
const FILTERS = [['all', T('الكل')], ['money', T('فلوس وصلت أو طلعت')], ['invoice', T('فواتير')], ['contract', T('عقود')], ['angebot', T('عروض')], ['expense', T('مصاريف')], ['income', T('دخل ثاني')]];
const ACTION = {
  login: T('دخول للوحة'), 'angebot.created': T('عرض جديد'), 'angebot.edited': T('تعديل عرض'), 'angebot.sent': T('إرسال عرض'), 'angebot.accepted': T('قبول عرض'), 'angebot.change_requested': T('طلب تعديل'),
  'angebot.archived': T('أرشفة عرض'), 'angebot.restored': T('رجوع من الأرشيف'), 'withdrawal.received': T('إلغاء من زبون'), 'invoice.created': T('فاتورة جديدة'), 'invoice.paid': T('دفع فاتورة'), 'invoice.unpaid': T('تراجع عن دفع'), 'invoice.cancelled': T('إلغاء فاتورة'),
  'contract.created': T('عقد جديد'), 'contract.ended': T('إنهاء عقد'), 'settings.saved': T('تعديل الإعدادات'), 'device.created': T('رمز جهاز جديد'), 'device.connected': T('ربط جهاز'), 'device.disconnected': T('فصل جهاز'),
  'material.created': T('مادة جديدة'), 'material.edited': T('تعديل مادة'), 'material.in': T('وارد مخزون'), 'material.out': T('صادر مخزون'), 'material.deleted': T('حذف مادة'), 'job.replied': T('رد على طلب توظيف'), 'finance.created': T('تسجيل مبلغ'), 'finance.edited': T('تعديل مبلغ'), 'finance.deleted': T('حذف مبلغ')
};
const actor = (a) => (a === 'admin' ? T('الإدارة') : a === 'customer' ? T('الزبون') : String(a || '').replace(/^device:/, ''));

function EntryForm({ client, type, onClose, onSaved }) {
  const [f, setF] = useState({ what: '', amount: '', date: today() });
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    const ok = await attempt(() => {
      if (!f.what.trim()) throw new Error(T('اكتب لشو المبلغ.'));
      if (!(toNum(f.amount) > 0)) throw new Error(T('اكتب المبلغ.'));
      const name = f.what.trim();
      return client.post('/finance', { type, client: name, categoryDe: name, categoryEn: name, categoryAr: name, amount: toNum(f.amount), status: 'paid', date: f.date, txCode: `TX-${crypto.randomUUID().slice(0, 8).toUpperCase()}` });
    }, T('انحفظ'));
    setBusy(false);
    if (ok) onSaved();
  };
  return (
    <Sheet title={type === 'expense' ? T('مصروف جديد') : T('دخل ثاني')} onClose={onClose} foot={<Btn tone="main" busy={busy} onClick={save}>{T('حفظ')}</Btn>}>
      {type === 'income' ? <p className="gk-p">{T('بس للمبالغ اللي ما إلها فاتورة هون. الفواتير بتنحسب لحالها لما تعلّمها «مدفوعة».')}</p> : null}
      <Field label={T('لشو؟')}><Text value={f.what} placeholder={type === 'expense' ? T('بنزين، مواد تنظيف، إيجار…') : ''} onChange={(what) => setF({ ...f, what })} /></Field>
      <div className="gk-grid">
        <Field label={T('المبلغ (€)')}><Num value={f.amount} onChange={(amount) => setF({ ...f, amount })} /></Field>
        <Field label={T('التاريخ')}><input className="gk-in" type="date" dir="ltr" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
      </div>
    </Sheet>
  );
}

function Log({ client, onBack }) {
  const { data, error, reload } = useLoad(async () => {
    const [log, mails, withdrawals] = await Promise.all([client.get('/accounting/log'), client.get('/accounting/mails'), client.get('/accounting/withdrawals')]);
    return { log, mails, withdrawals };
  }, [client]);
  return (
    <>
      <div className="gk-row"><button type="button" className="gk-ic" aria-label={T('رجوع')} onClick={onBack}><ArrowRight size={20} /></button><h1>{T('سجل العمليات')}</h1></div>
      {error && !data ? <Problem error={error} onRetry={reload} /> : !data ? <Loading /> : (
        <>
          {data.mails.length ? <section className="gk-card"><h2>{T('إيميلات لسا ما انبعتت')}</h2><ul className="gk-log">{data.mails.map((m) => <li key={m._id}><time className="num" dir="ltr">{stamp(m.createdAt)}</time><span>{m.kind === 'company' ? T('إشعار للشركة') : m.kind === 'job_reply' ? T('رد على طلب توظيف') : T('إيميل للزبون')} <button type="button" className="gk-chip" onClick={async () => { await attempt(() => client.post(`/accounting/mails/${m._id}/retry`), T('انبعت الإيميل')); reload(); }}>{T('إرسال مرة ثانية')}</button></span></li>)}</ul></section> : null}
          {data.withdrawals.length ? <section className="gk-card"><h2>{T('طلبات الإلغاء (Widerruf)')}</h2><ul className="gk-log">{data.withdrawals.map((w) => <li key={w._id}><time className="num" dir="ltr">{stamp(w.receivedAt)}</time><span dir="auto"><b>{w.name}</b> · {w.number} · {w.email}{w.angebot ? '' : T(' · ما لقينا عقد مطابق، راجعه')}</span></li>)}</ul></section> : null}
          <section className="gk-card"><h2>{T('آخر 500 عملية')}</h2><ul className="gk-log">{data.log.map((l) => <li key={l._id}><time className="num" dir="ltr">{stamp(l.at)}</time><span><b>{ACTION[l.action] || l.action}</b> {l.ref ? <span dir="auto">{l.ref}</span> : null} <span className="gk-mut">· {actor(l.actor)}</span></span></li>)}</ul></section>
        </>
      )}
    </>
  );
}

export default function Accounting({ client, go, id, data: shared }) {
  const now = Number(today().slice(0, 4));
  const [year, setYear] = useState(now);
  const [filter, setFilter] = useState('all');
  const [month, setMonth] = useState('');
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState('');
  const [limit, setLimit] = useState(100);
  const { data, error, reload } = useLoad(() => client.get(`/accounting/${year}`), [client, year, shared.documents]);
  const ready = data && data.year === String(year);

  const rows = useMemo(() => {
    if (!data) return [];
    const s = latinDigits(q).trim().toLowerCase();
    return data.entries.filter((e) => {
      const kind = filter === 'all' || (filter === 'money' ? e.paidAt : filter === 'invoice' ? ['invoice', 'storno'].includes(e.kind) : e.kind === filter);
      const day = filter === 'money' ? e.paidAt : e.date;
      return kind && (!month || day.startsWith(month)) && (!s || `${e.number} ${e.customerNo || ''} ${e.who} ${e.ref || ''}`.toLowerCase().includes(s));
    });
  }, [data, filter, month, q]);

  if (id === 'log') return <Log client={client} onBack={() => go('konten')} />;

  const csv = () => attempt(async () => {
    const url = URL.createObjectURL(await client.file(`/accounting/${year}.csv`));
    const a = document.createElement('a');
    a.href = url;
    a.download = `Buchhaltung-${year}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }, T('نزل ملف السنة'));
  const open = async (e) => {
    if (e.kind === 'angebot') return go('angebote', e.id);
    if (e.kind === 'contract') return go('vertraege', e.id);
    if (e.kind !== 'income' && e.kind !== 'expense') return go('rechnungen', e.id);
    const yes = await ask({ title: `${KIND[e.kind]}: ${e.who}`, text: `${eur(e.amount)} · ${dmy(e.date)}`, choices: [{ label: T('حذف'), value: 'del', tone: 'danger' }] });
    if (yes && (await ask({ title: T('أكيد نحذفه؟'), text: T('ما بيرجع بعد الحذف.'), ok: T('احذف'), danger: true })) && (await attempt(() => client.del(`/finance/${e.id}`), T('انحذف')))) reload();
    return undefined;
  };
  const t = ready && data.totals;
  return (
    <>
      <div className="gk-row gk-between">
        <h1>{T('الحسابات')}</h1>
        <div className="gk-row">
          <button type="button" className="gk-ic" aria-label={T('السنة اللي قبل')} onClick={() => { setYear(year - 1); setMonth(''); }}><Minus size={18} /></button>
          <b className="num" style={{ fontSize: '1.3rem' }}>{year}</b>
          <button type="button" className="gk-ic" aria-label={T('السنة اللي بعد')} disabled={year >= now} onClick={() => { setYear(year + 1); setMonth(''); }}><Plus size={18} /></button>
        </div>
      </div>
      <div className="gk-row">
        <Btn tone="main" icon={FileSpreadsheet} onClick={csv}>{T('ملف الضرائب لسنة')} {year}</Btn>
        <Btn icon={Minus} onClick={() => setAdding('expense')}>{T('مصروف')}</Btn>
        <Btn icon={Plus} onClick={() => setAdding('income')}>{T('دخل ثاني')}</Btn>
        <Btn tone="ghost" icon={BookOpen} onClick={() => go('konten', 'log')}>{T('سجل العمليات')}</Btn>
      </div>
      {error && !ready ? <Problem error={error} onRetry={reload} /> : !ready ? <Loading /> : (
        <>
          <div className="gk-stats">
            <div className="gk-stat green"><span>{T('وصلنا')}</span><b className="num" dir="ltr">{eur(t.received)}</b></div>
            <div className="gk-stat red"><span>{T('مصاريف')}</span><b className="num" dir="ltr">{eur(t.expenses)}</b></div>
            <div className="gk-stat"><span>{T('الربح')}</span><b className="num" dir="ltr">{eur(t.profit)}</b></div>
            <div className="gk-stat gold"><span>{T('بانتظار الدفع')}</span><b className="num" dir="ltr">{eur(t.open)}</b></div>
          </div>
          <p className="gk-mut">{t.count.invoices} {T('فاتورة بمبلغ')} {eur(t.invoiced)}{t.count.storno ? T(' (بعد {0} إلغاء)', t.count.storno) : ''} · {t.count.contracts} {T('عقد ·')} {t.count.angebote} {T('عرض، منهم')} {t.count.accepted} {T('مقبول')}{t.vat ? T(' · ضريبة بالفواتير {0}', eur(t.vat)) : ''}{T('. المبلغ بينحسب بيوم ما وصل أو طلع.')}</p>
          <div className="gk-tablewrap">
            <table className="gk-table">
              <thead><tr><th>{T('الشهر')}</th><th>{T('فواتير')}</th><th>{T('وصل')}</th><th>{T('مصاريف')}</th><th>{T('ربح')}</th></tr></thead>
              <tbody>
                {data.months.filter((m) => m.invoiced || m.received || m.expenses).map((m) => (
                  <tr key={m.month}><td><button type="button" className="gk-chip" aria-pressed={month === m.month} onClick={() => setMonth(month === m.month ? '' : m.month)}>{MONTHS[Number(m.month.slice(5)) - 1]}</button></td>{['invoiced', 'received', 'expenses', 'profit'].map((k) => <td key={k}><span className="num" dir="ltr">{eur(m[k])}</span></td>)}</tr>
                ))}
              </tbody>
              <tfoot><tr><td>{T('المجموع')}</td>{['invoiced', 'received', 'expenses', 'profit'].map((k) => <td key={k}><span className="num" dir="ltr">{eur(t[k])}</span></td>)}</tr></tfoot>
            </table>
          </div>
          <h2>{T('كل العمليات')}{month ? `: ${MONTHS[Number(month.slice(5)) - 1]}` : ''}</h2>
          <input className="gk-in" type="search" placeholder={T('دوّر على اسم، رقم زبون، رقم فاتورة…')} aria-label={T('بحث')} value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="gk-chips">{FILTERS.map(([k, x]) => <button key={k} type="button" className="gk-chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{x}</button>)}</div>
          {rows.length ? (
            <div className="gk-list">
              {rows.slice(0, limit).map((e) => (
                <button key={`${e.kind}${e.id}`} type="button" className="gk-line" onClick={() => open(e)}>
                  <div><b>{e.who || KIND[e.kind]}</b><small>{KIND[e.kind]}{e.kind === 'income' || e.kind === 'expense' ? '' : <> <span dir="ltr">{e.number}</span>{e.customerNo ? <> · <span dir="ltr">{e.customerNo}</span></> : null}</>} · {dmy(e.date)}{e.paidAt && e.paidAt !== e.date ? T(' · الدفع {0}', dmy(e.paidAt)) : ''}</small></div>
                  <div className="end"><span className="num" dir="ltr">{e.kind === 'expense' ? '−' : ''}{eur(e.amount)}</span><Badge status={e.status} /></div>
                </button>
              ))}
              {rows.length > limit ? <Btn onClick={() => setLimit(limit + 200)}>{T('باقي')} {rows.length - limit}{T('، اعرض أكثر')}</Btn> : null}
            </div>
          ) : <Empty icon={Trash2}>{T('ما في عمليات بهالفلتر.')}</Empty>}
        </>
      )}
      {adding ? <EntryForm client={client} type={adding} onClose={() => setAdding('')} onSaved={() => { setAdding(''); reload(); }} /> : null}
    </>
  );
}
