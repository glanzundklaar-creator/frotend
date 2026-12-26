import { useState } from 'react';
import { Archive, ArchiveRestore, CheckCheck, FileSignature, FileText, Pencil, Receipt, Send } from 'lucide-react';
import { DEVICE, dmy, eur, qty, stamp, who } from './format';
import { Badge, Btn, Loading, Problem, Sheet, ask, attempt, showPdf, useLoad } from './ui';
import { END, START, T, fromServer, lineOf } from './lang';

const place = (a) => a.input.addr || [a.customer.street, [a.customer.zip, a.customer.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');

export async function sendOffer(client, a) {
  const c = a.customer;
  if (!c.email || !c.street || !c.zip || !c.city) {
    await ask({ title: T('ناقص معلومات'), text: T('قبل الإرسال كمّل: {0}.\nاضغط «تعديل» واكتبها.', [!c.email && T('الإيميل'), !c.street && T('الشارع'), !c.zip && T('الرمز البريدي'), !c.city && T('المدينة')].filter(Boolean).join(T('، '))), choices: [{ label: T('تمام'), value: true, tone: 'main' }] });
    return null;
  }
  const yes = await ask({ title: a.status === 'draft' ? T('نبعت العرض للزبون؟') : T('نبعته مرة ثانية؟'), text: `${who(c)}\n${c.email}\n${eur(a.calc.gross)}`, ok: T('ابعت') });
  return yes ? attempt(() => client.post(`/angebote/${a._id}/send`), T('انبعت العرض للزبون')) : null;
}

export const offerPdf = (client, a) => showPdf(() => client.file(`/angebote/${a._id}/pdf`), `Angebot-${a.number}.pdf`);

export function OfferSheet({ client, id, admin, onClose, onEdit, onChanged, onOpenDocument }) {
  const { data: a, error, reload } = useLoad(() => client.get(`/angebote/${id}`), [client, id]);
  const [busy, setBusy] = useState('');
  const run = async (name, fn) => {
    setBusy(name);
    const v = await fn();
    setBusy('');
    if (v) {
      await reload();
      onChanged?.();
    }
    return v;
  };
  if (!a) return <Sheet title={T('العرض')} onClose={onClose}>{error ? <Problem error={error} onRetry={reload} /> : <Loading />}</Sheet>;

  const docs = a.documents || [];
  const live = (type) => docs.find((d) => d.type === type && !d.cancelledAt);
  const open = ['draft', 'sent', 'change_requested'].includes(a.status);

  const edit = async () => {
    if (a.status === 'draft') return onEdit(a);
    const text = open ? T('بعد التعديل بيوقف الرابط اللي عند الزبون. لازم تبعتله العرض من جديد.') : T('الزبون وافق على هالعرض. إذا عدّلته، بتنلغى الموافقة وبتحتاج موافقة جديدة منه.');
    return (await ask({ title: T('تعديل العرض'), text, ok: T('عدّل') })) ? onEdit(a) : undefined;
  };
  const acceptFor = async () => {
    if (!(await ask({ title: T('الزبون وافق؟'), text: T('استعملها إذا وافق الزبون بالتلفون أو على الورق. بيوصله إيميل تأكيد.'), ok: T('نعم، وافق') }))) return null;
    try {
      return await client.post(`/angebote/${a._id}/accept`);
    } catch (e) {
      if (e.code !== 'early_start_choice') return attempt(() => { throw e; });
      const early = await ask({
        title: T('الموعد قبل نهاية الـ14 يوم'),
        text: T('الزبون الشخصي إله حق يلغي خلال 14 يوم. هل طلب بشكل واضح إنكم تبلشوا قبلها؟'),
        choices: [{ label: T('نعم، طلب نبلّش قبل'), value: 'yes', tone: 'main' }, { label: T('لا، منستنى'), value: 'no' }]
      });
      return early ? attempt(() => client.post(`/angebote/${a._id}/accept`, { earlyStart: early === 'yes' })) : null;
    }
  };
  const make = async (type) => {
    const start = await ask({
      title: type === 'invoice' ? T('عمل فاتورة') : T('عمل عقد'),
      text: type === 'invoice' ? T('الفاتورة بعد ما تطلع ما بتتعدّل، بس بتنلغى بفاتورة إلغاء. راجع التاريخ.') : a.monthly ? T('{0} مرة بالأسبوع، {1} بالشهر.', qty(a.monthly.perWeek), eur(a.monthly.gross)) : T('العرض ما فيه عقد دائم. رح ينعمل العقد على زيارة وحدة بالأسبوع ومدة مفتوحة.'),
      input: 'date',
      label: type === 'invoice' ? T('تاريخ التنفيذ') : T('تاريخ بداية العقد'),
      value: a.acceptance?.earliestStart > a.input.serviceDate ? a.acceptance.earliestStart : a.input.serviceDate,
      choices: [{ label: type === 'invoice' ? T('اعمل الفاتورة') : T('اعمل العقد'), tone: 'main' }]
    });
    if (!start) return null;
    const v = await attempt(() => client.post(`/documents/${type}`, { angebot: a._id, ...(type === 'invoice' ? { serviceDate: start } : { start }) }), type === 'invoice' ? T('طلعت الفاتورة') : T('طلع العقد'));
    if (v) onOpenDocument(v);
    return v;
  };

  const actions = (
    <>
      {open ? <Btn tone="main" icon={Send} busy={busy === 'send'} onClick={() => run('send', () => sendOffer(client, a))}>{a.status === 'draft' ? T('إرسال للزبون') : T('إرسال مرة ثانية')}</Btn> : null}
      {admin && a.status === 'accepted' && !live('invoice') && !live('contract') ? <Btn tone="main" icon={Receipt} busy={busy === 'invoice'} onClick={() => run('invoice', () => make('invoice'))}>{T('عمل فاتورة')}</Btn> : null}
      {admin && a.status === 'accepted' && !live('contract') && (a.monthly || !live('invoice')) ? <Btn tone={a.monthly ? 'main' : ''} icon={FileSignature} busy={busy === 'contract'} onClick={() => run('contract', () => make('contract'))}>{T('عمل عقد')}</Btn> : null}
      <Btn icon={FileText} onClick={() => offerPdf(client, a)}>{T('عرض وطباعة')}</Btn>
      {open || (admin && !live('invoice') && !live('contract')) ? <Btn icon={Pencil} onClick={edit}>{T('تعديل')}</Btn> : null}
      {admin && ['sent', 'change_requested'].includes(a.status) ? <Btn icon={CheckCheck} busy={busy === 'accept'} onClick={() => run('accept', acceptFor)}>{T('وافق شخصياً')}</Btn> : null}
      {admin ? <Btn tone="ghost" icon={a.archivedAt ? ArchiveRestore : Archive} onClick={() => run('archive', () => attempt(() => client.post(`/angebote/${a._id}/archive`, { archived: !a.archivedAt }), a.archivedAt ? T('رجع من الأرشيف') : T('صار بالأرشيف')))}>{a.archivedAt ? T('رجّعه') : T('أرشفة')}</Btn> : null}
    </>
  );

  return (
    <Sheet title={T('عرض {0}', a.number)} wide onClose={onClose} foot={actions}>
      <div className="gk-row gk-between"><Badge status={a.archivedAt ? 'archived' : a.status} /><span className="gk-sum num" dir="ltr" style={{ fontSize: '1.6rem' }}>{eur(a.calc.gross)}</span></div>
      {a.mailState === 'failed' ? <div className="gk-note bad"><p>{T('آخر مرة ما انبعت الإيميل. العرض محفوظ، جرّب ابعته كمان مرة.')}</p></div> : null}
      {a.changeRequest && a.status === 'change_requested' ? <div className="gk-note"><p><b>{T('الزبون طلب تعديل:')}</b></p><p dir="auto" style={{ whiteSpace: 'pre-line' }}>{a.changeRequest.text}</p></div> : null}
      {a.withdrawal ? <div className="gk-note bad"><p><b>{T('الزبون ألغى بتاريخ')} {a.withdrawal.stamp}.</b> {a.withdrawal.inTime ? T('الإلغاء ضمن الـ14 يوم.') : T('الإلغاء بعد الـ14 يوم، راجعه.')}</p></div> : null}
      {a.acceptance ? (
        <div className="gk-note green">
          <p><b>{T('وافق الزبون بتاريخ')} {a.acceptance.stamp}</b>{a.acceptance.by === 'admin' ? T(' (سجّلتها الإدارة)') : ''}</p>
          {a.acceptance.earlyStart ? <p>{T('طلب نبلّش قبل نهاية الـ14 يوم.')}</p> : null}
          {a.acceptance.earliestStart ? <p><b>{T('لا تبلّش قبل')} {dmy(a.acceptance.earliestStart)}.</b> {T('الزبون ما طلب بداية أبكر.')}</p> : null}
          {a.acceptance.withdrawUntil && a.status === 'accepted' ? <p>{T('بيقدر يلغي لحد')} {dmy(a.acceptance.withdrawUntil)}.</p> : null}
        </div>
      ) : null}
      <dl className="gk-dl">
        <dt>{T('الزبون')}</dt><dd>{who(a.customer)}{a.customer.kind === 'business' ? T(' (شركة)') : ''}</dd>
        {a.customer.number ? <><dt>{T('رقم الزبون')}</dt><dd dir="ltr" style={{ textAlign: START }}>{a.customer.number}</dd></> : null}
        {a.customer.phone ? <><dt>{T('الهاتف')}</dt><dd><a href={`tel:${a.customer.phone.replace(/[^\d+]/g, '')}`} dir="ltr">{a.customer.phone}</a></dd></> : null}
        {a.customer.email ? <><dt>{T('الإيميل')}</dt><dd dir="ltr" style={{ textAlign: START }}>{a.customer.email}</dd></> : null}
        <dt>{T('المكان')}</dt><dd>{place(a) || '—'}</dd>
        <dt>{T('الموعد')}</dt><dd>{dmy(a.input.serviceDate)}</dd>
        {a.monthly ? <><dt>{T('عقد دائم')}</dt><dd>{a.monthly.perWeek}{T('× بالأسبوع ·')} <span className="num" dir="ltr">{eur(a.monthly.gross)}</span> {T('بالشهر')}</dd></> : null}
        {a.input.note ? <><dt>{T('ملاحظة للزبون')}</dt><dd dir="auto">{a.input.note}</dd></> : null}
        {a.input.internalNote ? <><dt>{T('ملاحظة داخلية')}</dt><dd dir="auto">{a.input.internalNote}</dd></> : null}
        {admin ? <><dt>{T('من جهاز')}</dt><dd>{DEVICE[a.source.kind]} · {a.source.name === 'Verwaltung' ? T('الإدارة') : a.source.name}</dd></> : null}
      </dl>
      <div className="gk-tablewrap">
        <table className="gk-table">
          <tbody>
            {a.calc.lines.map((l) => <tr key={l.desc}><td className="text">{lineOf(l)}</td><td className="num" dir="ltr" style={{ textAlign: END }}>{eur(l.total)}</td></tr>)}
            {a.calc.disc > 0 ? <tr><td>{T('خصم')} {qty(a.calc.discPct)}%</td><td className="num" dir="ltr" style={{ textAlign: END }}>−{eur(a.calc.disc)}</td></tr> : null}
          </tbody>
        </table>
      </div>
      {docs.length ? <><h3>{T('المستندات')}</h3><div className="gk-chips">{docs.map((d) => <button key={d._id} type="button" className="gk-chip" onClick={() => onOpenDocument(d)}>{d.number}{d.cancelledAt ? T(' (ملغى)') : ''}</button>)}</div></> : null}
      <h3>{T('شو صار')}</h3>
      <ul className="gk-log">{[...a.events].reverse().map((e, i) => <li key={i}><time className="num" dir="ltr">{stamp(e.at)}</time><span dir="auto">{e.type === 'change_requested' ? T('طلب تعديل: {0}', e.text) : fromServer(e.text)}</span></li>)}</ul>
    </Sheet>
  );
}
