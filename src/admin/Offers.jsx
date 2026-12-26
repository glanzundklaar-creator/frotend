import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, FileText, Laptop, Plus, Smartphone, Tablet } from 'lucide-react';
import { DEVICE, dmy, eur, who } from '../app/format';
import { Badge, Btn, Empty, Loading, Problem, toast, useLoad } from '../app/ui';
import QuoteForm, { blankForm, formOf } from '../app/QuoteForm';
import { OfferSheet } from '../app/Offer';
import { T, unsaved } from '../app/lang';

const FILTERS = [['all', T('الكل')], ['draft', T('ما انبعت')], ['sent', T('بانتظار الزبون')], ['change_requested', T('طلب تعديل')], ['accepted', T('مقبول')], ['withdrawn', T('ملغى')], ['archived', T('الأرشيف')]];
const ICON = { ipad: Tablet, tablet: Tablet, phone: Smartphone, laptop: Laptop };

function Editor({ client, offer, onBack, onSaved }) {
  const [form, setForm] = useState(() => (offer ? formOf(offer) : blankForm()));
  const [clientId] = useState(() => crypto.randomUUID());
  const config = useLoad(() => client.get('/devices/config'), [client]);
  useEffect(() => () => { unsaved.on = false; }, []);
  const change = (f) => { unsaved.on = true; setForm(f); };
  const save = async (body) => {
    const reopen = offer && ['accepted', 'withdrawn'].includes(offer.status);
    const v = offer ? await client.put(`/angebote/${offer._id}`, { ...body, rev: offer.rev, reopen }) : await client.post('/angebote', { ...body, clientId });
    toast(T('انحفظ العرض'));
    onSaved(v);
  };
  return (
    <>
      <div className="gk-row"><button type="button" className="gk-ic" aria-label={T('رجوع')} onClick={onBack}><ArrowRight size={20} /></button><h1>{offer ? T('تعديل {0}', offer.number) : T('عرض جديد')}</h1></div>
      {config.data ? <QuoteForm client={client} config={config.data} value={form} onChange={change} onSave={save} saveLabel={offer ? T('حفظ التعديل') : T('حفظ العرض')} /> : config.error ? <Problem error={config.error} onRetry={config.reload} /> : <Loading />}
    </>
  );
}

export default function Offers({ client, data, reload, go, id }) {
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const open = (v) => go('angebote', v);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return data.offers.filter((a) => (filter === 'archived' ? a.archivedAt : !a.archivedAt && (filter === 'all' || a.status === filter)) && (!s || `${a.number} ${a.customer.number || ''} ${who(a.customer)} ${a.customer.phone} ${a.customer.email} ${a.customer.city}`.toLowerCase().includes(s)));
  }, [data.offers, filter, q]);

  if (editing || id === 'neu') {
    return <Editor key={editing?._id || 'neu'} client={client} offer={editing} onBack={() => { setEditing(null); if (id === 'neu') open(''); }} onSaved={async (v) => { await reload(); setEditing(null); open(v._id); }} />;
  }
  return (
    <>
      <div className="gk-row gk-between"><h1>{T('العروض')}</h1><Btn tone="main" icon={Plus} onClick={() => open('neu')}>{T('عرض جديد')}</Btn></div>
      <input className="gk-in" type="search" placeholder={T('دوّر على اسم، رقم زبون، رقم عرض، تلفون…')} aria-label={T('بحث')} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="gk-chips">{FILTERS.map(([k, t]) => <button key={k} type="button" className="gk-chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{t}</button>)}</div>
      {list.length ? (
        <div className="gk-list">
          {list.map((a) => {
            const Icon = ICON[a.source.kind] || Laptop;
            return (
              <button key={a._id} type="button" className="gk-line" onClick={() => open(a._id)}>
                <div><b>{who(a.customer)}</b><small><span dir="ltr">{a.number}</span> · {a.customer.number ? <><span dir="ltr">{a.customer.number}</span> · </> : null}{dmy(a.date)} · <Icon size={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> {DEVICE[a.source.kind]}</small></div>
                <div className="end"><span className="num" dir="ltr">{eur(a.calc.gross)}</span><Badge status={a.archivedAt ? 'archived' : a.status} /></div>
              </button>
            );
          })}
        </div>
      ) : <Empty icon={FileText}>{data.offers.length ? T('ما في عروض بهالفلتر.') : T('لسا ما في عروض. أول عرض من التاب بيطلع هون.')}</Empty>}
      {id ? <OfferSheet key={id} admin client={client} id={id} onClose={() => open('')} onChanged={reload} onEdit={setEditing} onOpenDocument={(d) => go(d.type === 'contract' ? 'vertraege' : 'rechnungen', d._id)} /> : null}
    </>
  );
}
