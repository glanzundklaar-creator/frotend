import { useMemo } from 'react';
import { AlarmClock, CircleCheck, Globe, MailWarning, MessageSquareText, Package, Plus, Receipt, Send, Settings, Star, TriangleAlert, Undo2, UserPlus } from 'lucide-react';
import { eur, invoiceState, today, who } from '../app/format';
import { Btn, useLoad } from '../app/ui';
import { T } from '../app/lang';

const ONE_WEEK = 7 * 86400000;
const names = (list) => list.slice(0, 3).map((a) => who(a.customer)).join(T('، ')) + (list.length > 3 ? '…' : '');

export default function Home({ client, data, go }) {
  const year = today().slice(0, 4);
  const extra = useLoad(async () => {
    const [stats, reviews, mails, books] = await Promise.all([client.get('/stats'), client.get('/reviews?all=true'), client.get('/accounting/mails'), client.get(`/accounting/${year}`)]);
    return { stats, reviews, mails, totals: books.totals };
  }, [client, year, data]);
  const x = extra.data;

  const todo = useMemo(() => {
    const live = data.offers.filter((a) => !a.archivedAt);
    const used = new Set(data.documents.filter((d) => !d.cancelledAt && d.type !== 'storno').map((d) => d.angebot));
    const pick = (s) => live.filter((a) => a.status === s);
    const one = (list, page) => () => go(page, list.length === 1 ? list[0]._id : '');
    const change = pick('change_requested');
    const ready = pick('accepted').filter((a) => !used.has(a._id));
    const drafts = pick('draft');
    const gone = live.filter((a) => a.withdrawal && Date.now() - new Date(a.withdrawal.at) < ONE_WEEK * 2);
    const late = data.documents.filter((d) => d.type === 'invoice' && invoiceState(d) === 'overdue');
    const low = data.materials.filter((m) => m.kind === 'c' && m.stock <= m.min);
    const pending = x ? x.reviews.filter((r) => r.status === 'pending').length : 0;
    return [
      ready.length && { icon: CircleCheck, tone: 'good', title: T('{0} {1} فاتورة أو عقد', ready.length, ready.length === 1 ? T('عرض مقبول بده') : T('عروض مقبولة بدها')), note: names(ready), go: one(ready, 'angebote') },
      change.length && { icon: MessageSquareText, title: T('{0} طلب تعديل من الزباين', change.length), note: names(change), go: one(change, 'angebote') },
      gone.length && { icon: Undo2, tone: 'bad', title: T('زبون ألغى العقد'), note: names(gone), go: one(gone, 'angebote') },
      late.length && { icon: AlarmClock, tone: 'bad', title: T('{0} فاتورة متأخرة بالدفع', late.length), note: `${eur(late.reduce((s, d) => s + d.calc.gross, 0))} · ${names(late)}`, go: one(late, 'rechnungen') },
      drafts.length && { icon: Send, title: T('{0} عرض محفوظ وما انبعت', drafts.length), note: names(drafts), go: one(drafts, 'angebote') },
      data.settings.missing.length && { icon: Settings, title: T('كمّل بيانات الشركة'), note: T('الفاتورة ما بتطلع بدون الرقم الضريبي وIBAN'), go: () => go('einstellungen') },
      x && x.mails.length && { icon: MailWarning, tone: 'bad', title: T('{0} إيميل لسا ما انبعت', x.mails.length), note: T('السيرفر بيرجع يحاول لحاله'), go: () => go('konten', 'log') },
      x && x.stats.pendingOrders && { icon: Globe, title: T('{0} طلب جديد من الموقع', x.stats.pendingOrders), note: T('زباين طلبوا سعر من الموقع'), go: () => go('anfragen') },
      pending && { icon: Star, title: T('{0} تقييم بيستنى موافقتك', pending), note: T('ما بيظهر بالموقع قبل ما تنشره'), go: () => go('bewertungen') },
      x && x.stats.newJobs && { icon: UserPlus, title: T('{0} طلب توظيف جديد', x.stats.newJobs), note: '', go: () => go('jobs') },
      low.length && { icon: Package, title: T('{0} مادة قربت تخلص', low.length), note: low.slice(0, 3).map((m) => m.name).join(T('، ')), go: () => go('material') }
    ].filter(Boolean);
  }, [data, x, go]);

  return (
    <>
      <div className="gk-row gk-between"><h1>{T('أهلاً، هاد شغل اليوم')}</h1><Btn tone="main" icon={Plus} onClick={() => go('angebote', 'neu')}>{T('عرض جديد')}</Btn></div>
      {extra.error ? <div className="gk-note bad"><p>{extra.error}</p></div> : null}
      <div className="gk-stats">
        <div className="gk-stat green"><span>{T('وصلنا بسنة')} {year}</span><b className="num" dir="ltr">{x ? eur(x.totals.received) : '…'}</b></div>
        <div className="gk-stat gold"><span>{T('بانتظار الدفع')}</span><b className="num" dir="ltr">{x ? eur(x.totals.open) : '…'}</b></div>
        <div className="gk-stat"><span>{T('المصاريف')}</span><b className="num" dir="ltr">{x ? eur(x.totals.expenses) : '…'}</b></div>
        <div className="gk-stat"><span>{T('الربح')}</span><b className="num" dir="ltr">{x ? eur(x.totals.profit) : '…'}</b></div>
      </div>
      <h2>{T('بدها منك شي')}</h2>
      {todo.length ? (
        <div className="gk-list">
          {todo.map((t) => <button key={t.title} type="button" className={`gk-todo ${t.tone || ''}`} onClick={t.go}><i><t.icon size={22} /></i><span><b>{t.title}</b><small>{t.note}</small></span></button>)}
        </div>
      ) : <div className="gk-note green"><p><Receipt size={18} style={{ display: 'inline', verticalAlign: '-3px' }} /> {T('كل شي مرتب، ما في شي مستني.')}</p></div>}
      {x && x.totals.overdue > 0 ? <p className="gk-mut"><TriangleAlert size={16} style={{ display: 'inline', verticalAlign: '-3px' }} /> {T('من المبلغ اللي بانتظار الدفع، المتأخر')} {eur(x.totals.overdue)}.</p> : null}
    </>
  );
}
