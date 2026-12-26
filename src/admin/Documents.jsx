import { useMemo, useState } from 'react';
import { Ban, CircleCheck, FileSignature, FileText, Printer, Receipt, RotateCcw } from 'lucide-react';
import { MONTHS, dmy, eur, invoiceState, monthName, today, who } from '../app/format';
import { Badge, Btn, Empty, Sheet, ask, attempt, showPdf } from '../app/ui';
import { START, T } from '../app/lang';

const NAME = { invoice: 'Rechnung', storno: 'Storno', contract: 'Vertrag' };
const pdf = (client, d) => showPdf(() => client.file(`/documents/${d._id}/pdf`), `${NAME[d.type]}-${d.number}.pdf`);
const contractState = (d) => (d.cancelledAt ? 'ended' : 'active');

const search = (list, q) => {
  const s = q.trim().toLowerCase();
  return s ? list.filter((d) => `${d.number} ${d.refNumber} ${d.customer.number || ''} ${who(d.customer)}`.toLowerCase().includes(s)) : list;
};

function Row({ d, state, note, amount, onOpen }) {
  return (
    <button type="button" className="gk-line" onClick={onOpen}>
      <div><b>{who(d.customer)}</b><small><span dir="ltr">{d.number}</span> · {d.customer.number ? <><span dir="ltr">{d.customer.number}</span> · </> : null}{note}</small></div>
      <div className="end"><span className="num" dir="ltr">{eur(amount)}</span><Badge status={state} /></div>
    </button>
  );
}

export function Invoices({ client, data, reload, go, id }) {
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const all = useMemo(() => data.documents.filter((d) => d.type !== 'contract'), [data.documents]);
  const list = search(all.filter((d) => filter === 'all' || (filter === 'open' ? ['open', 'overdue'].includes(invoiceState(d)) : filter === 'storno' ? d.type === 'storno' || d.cancelledAt : invoiceState(d) === filter)), q);
  const d = id && all.find((x) => x._id === id);
  const close = () => go('rechnungen');
  const run = async (fn, text) => { if (await attempt(fn, text)) await reload(); };

  const pay = async () => {
    const date = await ask({ title: T('وصل الدفع؟'), text: T('{0}، {1}', who(d.customer), eur(d.calc.gross)), input: 'date', label: T('بأي تاريخ وصل'), value: today(), choices: [{ label: T('نعم، مدفوعة'), tone: 'main' }] });
    if (date) await run(() => client.post(`/documents/${d._id}/paid`, { paid: true, date }), T('تسجّل الدفع'));
  };
  const cancel = async () => {
    const yes = await ask({ title: T('إلغاء الفاتورة {0}؟', d.number), text: T('الفاتورة ما بتنحذف، لأن القانون بيمنع. رح تطلع فاتورة إلغاء (Stornorechnung) برقم جديد، وما بترجع بعدها.'), ok: T('ألغيها'), danger: true });
    if (yes) await run(() => client.post(`/documents/${d._id}/cancel`), T('انلغت الفاتورة'));
  };
  return (
    <>
      <h1>{T('الفواتير')}</h1>
      <input className="gk-in" type="search" placeholder={T('دوّر على اسم، رقم زبون، رقم فاتورة…')} aria-label={T('بحث')} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="gk-chips">{[['all', T('الكل')], ['open', T('بانتظار الدفع')], ['overdue', T('متأخرة')], ['paid', T('مدفوعة')], ['storno', T('ملغاة')]].map(([k, t]) => <button key={k} type="button" className="gk-chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{t}</button>)}</div>
      {list.length ? <div className="gk-list">{list.map((x) => <Row key={x._id} d={x} state={invoiceState(x)} amount={x.calc.gross} note={x.type === 'storno' ? T('إلغاء {0}', x.refNumber) : `${dmy(x.date)}${x.period ? ` · ${monthName(x.period)}` : ''}`} onOpen={() => go('rechnungen', x._id)} />)}</div> : <Empty icon={Receipt}>{all.length ? T('ما في فواتير بهالفلتر.') : T('لسا ما في فواتير. الفاتورة بتنعمل من عرض مقبول.')}</Empty>}
      {d ? (
        <Sheet
          title={d.type === 'storno' ? T('فاتورة إلغاء {0}', d.number) : T('فاتورة {0}', d.number)}
          onClose={close}
          foot={<>
            <Btn tone="main" icon={Printer} onClick={() => pdf(client, d)}>{T('عرض وطباعة')}</Btn>
            {d.type === 'invoice' && !d.cancelledAt ? (d.paidAt ? <Btn icon={RotateCcw} onClick={async () => { if (await ask({ title: T('ترجع «مو مدفوعة»؟'), ok: T('نعم') })) await run(() => client.post(`/documents/${d._id}/paid`, { paid: false }), T('صارت بانتظار الدفع')); }}>{T('مو مدفوعة')}</Btn> : <Btn icon={CircleCheck} onClick={pay}>{T('وصل الدفع')}</Btn>) : null}
            {d.angebot ? <Btn icon={FileText} onClick={() => go('angebote', d.angebot)}>{T('العرض')}</Btn> : null}
            {d.type === 'invoice' && !d.cancelledAt ? <Btn tone="danger" icon={Ban} onClick={cancel}>{T('إلغاء')}</Btn> : null}
          </>}
        >
          <div className="gk-row gk-between"><Badge status={invoiceState(d)} /><span className="gk-sum num" dir="ltr" style={{ fontSize: '1.6rem' }}>{eur(d.calc.gross)}</span></div>
          <dl className="gk-dl">
            <dt>{T('الزبون')}</dt><dd>{who(d.customer)}</dd>
            {d.customer.number ? <><dt>{T('رقم الزبون')}</dt><dd dir="ltr" style={{ textAlign: START }}>{d.customer.number}</dd></> : null}
            <dt>{T('التاريخ')}</dt><dd>{dmy(d.date)}</dd>
            {d.period ? <><dt>{T('عن شهر')}</dt><dd>{monthName(d.period)}</dd></> : <><dt>{T('تاريخ التنفيذ')}</dt><dd>{dmy(d.serviceDate)}</dd></>}
            {d.type === 'invoice' ? <><dt>{T('آخر موعد للدفع')}</dt><dd>{dmy(d.dueDate)}</dd></> : null}
            {d.paidAt ? <><dt>{d.type === 'storno' ? T('رجع المبلغ') : T('اندفعت')}</dt><dd>{dmy(d.paidAt)}</dd></> : null}
            <dt>{d.type === 'storno' ? T('بتلغي الفاتورة') : T('مبنية على')}</dt><dd dir="ltr" style={{ textAlign: START }}>{d.refNumber}</dd>
            {d.cancelledBy ? <><dt>{T('فاتورة الإلغاء')}</dt><dd dir="ltr" style={{ textAlign: START }}>{d.cancelledBy}</dd></> : null}
          </dl>
        </Sheet>
      ) : null}
    </>
  );
}

function MonthPicker({ contract, documents, onPick, onClose }) {
  const done = new Set(documents.filter((x) => x.contract === contract._id && x.type === 'invoice' && !x.cancelledAt).map((x) => x.period));
  const now = today().slice(0, 7);
  // From the start of the contract up to next month, newest first.
  const months = [];
  let [y, m] = now.split('-').map(Number);
  if (++m > 12) { m = 1; y++; }
  for (let i = 0; i < 14; i++) {
    const p = `${y}-${String(m).padStart(2, '0')}`;
    if (p < contract.terms.start.slice(0, 7)) break;
    months.push(p);
    if (--m < 1) { m = 12; y--; }
  }
  const list = contract.cancelledAt ? months.filter((p) => p <= now) : months;
  return (
    <Sheet title={T('فاتورة أي شهر؟')} onClose={onClose}>
      {list.length ? (
        <div className="gk-opts">
          {list.map((p) => <button key={p} type="button" className="gk-opt" disabled={done.has(p)} style={done.has(p) ? { opacity: 0.5 } : undefined} onClick={() => onPick(p)}><b>{MONTHS[Number(p.slice(5)) - 1]}</b><small>{p.slice(0, 4)}{done.has(p) ? T(' · معمولة') : ''}</small></button>)}
        </div>
      ) : <p className="gk-p">{T('العقد بيبلّش')} {dmy(contract.terms.start)}{T('. فاتورة أول شهر بتقدر تعملها من الشهر اللي قبله.')}</p>}
    </Sheet>
  );
}

export function Contracts({ client, data, reload, go, id }) {
  const [filter, setFilter] = useState('active');
  const [q, setQ] = useState('');
  const [month, setMonth] = useState(null);
  const all = useMemo(() => data.documents.filter((d) => d.type === 'contract'), [data.documents]);
  const list = search(all.filter((d) => filter === 'all' || contractState(d) === filter), q);
  const d = id && all.find((x) => x._id === id);

  const bill = async (period) => {
    const c = month;
    setMonth(null);
    const v = await attempt(() => client.post(`/documents/${c._id}/month`, { period }), T('طلعت فاتورة الشهر'));
    if (!v) return;
    await reload();
    go('rechnungen', v._id);
  };
  const end = async () => {
    const yes = await ask({ title: T('إنهاء العقد {0}؟', d.number), text: T('العقد بيضل محفوظ، بس ما بتقدر تعمل فواتير للأشهر الجاية.'), ok: T('أنهيه'), danger: true });
    if (yes && (await attempt(() => client.post(`/documents/${d._id}/cancel`), T('انتهى العقد')))) await reload();
  };
  const bills = d ? data.documents.filter((x) => x.contract === d._id) : [];
  return (
    <>
      <h1>{T('العقود')}</h1>
      <input className="gk-in" type="search" placeholder={T('دوّر على اسم، رقم زبون، رقم فاتورة…')} aria-label={T('بحث')} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="gk-chips">{[['active', T('شغّالة')], ['ended', T('منتهية')], ['all', T('الكل')]].map(([k, t]) => <button key={k} type="button" className="gk-chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{t}</button>)}</div>
      {list.length ? <div className="gk-list">{list.map((x) => <Row key={x._id} d={x} state={contractState(x)} amount={x.terms.gross} note={T('{0}× بالأسبوع · من {1} · المبلغ بالشهر', x.terms.perWeek, dmy(x.terms.start))} onOpen={() => go('vertraege', x._id)} />)}</div> : <Empty icon={FileSignature}>{all.length ? T('ما في عقود بهالفلتر.') : T('لسا ما في عقود. العقد بينعمل من عرض مقبول.')}</Empty>}
      {d ? (
        <Sheet
          title={T('عقد {0}', d.number)}
          onClose={() => go('vertraege')}
          foot={<>
            <Btn tone="main" icon={Receipt} onClick={() => setMonth(d)}>{T('فاتورة شهر')}</Btn>
            <Btn icon={Printer} onClick={() => pdf(client, d)}>{T('عرض وطباعة')}</Btn>
            <Btn icon={FileText} onClick={() => go('angebote', d.angebot)}>{T('العرض')}</Btn>
            {d.cancelledAt ? null : <Btn tone="danger" icon={Ban} onClick={end}>{T('إنهاء العقد')}</Btn>}
          </>}
        >
          <div className="gk-row gk-between"><Badge status={contractState(d)} /><span><span className="gk-sum num" dir="ltr" style={{ fontSize: '1.6rem' }}>{eur(d.terms.gross)}</span> {T('بالشهر')}</span></div>
          <dl className="gk-dl">
            <dt>{T('الزبون')}</dt><dd>{who(d.customer)}</dd>
            {d.customer.number ? <><dt>{T('رقم الزبون')}</dt><dd dir="ltr" style={{ textAlign: START }}>{d.customer.number}</dd></> : null}
            <dt>{T('المكان')}</dt><dd>{d.addr}</dd>
            <dt>{T('بيبلّش')}</dt><dd>{dmy(d.terms.start)}</dd>
            <dt>{T('الزيارات')}</dt><dd>{d.terms.perWeek}{T('× بالأسبوع')}</dd>
            <dt>{T('المدة')}</dt><dd>{d.terms.months ? T('أول {0} شهر، وبعدها مفتوح', d.terms.months) : T('مفتوح، الإلغاء قبل 4 أسابيع')}</dd>
          </dl>
          {bills.length ? <><h3>{T('فواتير العقد')}</h3><div className="gk-list">{bills.map((x) => <Row key={x._id} d={x} state={invoiceState(x)} amount={x.calc.gross} note={x.period ? monthName(x.period) : dmy(x.date)} onOpen={() => go('rechnungen', x._id)} />)}</div></> : null}
        </Sheet>
      ) : null}
      {month ? <MonthPicker contract={month} documents={data.documents} onPick={bill} onClose={() => setMonth(null)} /> : null}
    </>
  );
}
