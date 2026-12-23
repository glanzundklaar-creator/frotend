import { useState } from 'react';
import { Package, Plus } from 'lucide-react';
import { eur, qty, stamp, toNum } from '../app/format';
import { Btn, Empty, Field, Num, Sheet, Text, ask, attempt } from '../app/ui';
import { T } from '../app/lang';

function Edit({ client, item, onClose, onSaved }) {
  const [f, setF] = useState(item || { name: '', unit: 'Stk', kind: 'c', stock: '', min: '', cost: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const save = async () => {
    setBusy(true);
    const body = { name: f.name, unit: f.unit, kind: f.kind, stock: toNum(f.stock), min: toNum(f.min), cost: toNum(f.cost) };
    const ok = await attempt(() => {
      if (!f.name.trim()) throw new Error(T('اكتب اسم المادة.'));
      return item ? client.put(`/materials/${item._id}`, body) : client.post('/materials', body);
    }, T('انحفظت المادة'));
    setBusy(false);
    if (ok) onSaved();
  };
  const remove = async () => {
    if ((await ask({ title: T('حذف {0}؟', item.name), text: T('سجل الحركات القديمة بيضل محفوظ.'), ok: T('احذف'), danger: true })) && (await attempt(() => client.del(`/materials/${item._id}`), T('انحذفت')))) onSaved();
  };
  return (
    <Sheet title={item ? T('تعديل مادة') : T('مادة جديدة')} onClose={onClose} foot={<><Btn tone="main" busy={busy} onClick={save}>{T('حفظ')}</Btn>{item ? <Btn tone="danger" onClick={remove}>{T('حذف')}</Btn> : null}</>}>
      <div className="gk-grid">
        <Field label={T('الاسم')} wide><Text value={f.name} onChange={set('name')} /></Field>
        <Field label={T('النوع')}><select className="gk-in" value={f.kind} onChange={(e) => set('kind')(e.target.value)}><option value="c">{T('مادة بتخلص')}</option><option value="e">{T('معدات بتضل')}</option></select></Field>
        <Field label={T('الوحدة')}><Text dir="ltr" value={f.unit} onChange={set('unit')} /></Field>
        {item ? null : <Field label={T('الكمية الموجودة هلق')}><Num value={f.stock} onChange={set('stock')} /></Field>}
        <Field label={T('نبّهني إذا صارت أقل من')}><Num value={f.min} onChange={set('min')} /></Field>
        <Field label={T('سعر الوحدة علينا (€)')}><Num value={f.cost} onChange={set('cost')} /></Field>
      </div>
    </Sheet>
  );
}

function Move({ client, item, type, onClose, onSaved }) {
  const [n, setN] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    const ok = await attempt(() => client.post(`/materials/${item._id}/move`, { type, qty: toNum(n), note }), T('تسجّلت الحركة'));
    setBusy(false);
    if (ok) onSaved();
  };
  return (
    <Sheet title={`${type === 'in' ? T('اشترينا') : T('استعملنا')}: ${item.name}`} onClose={onClose} foot={<Btn tone="main" busy={busy} onClick={save}>{T('حفظ')}</Btn>}>
      <Field label={T('الكمية ({0})', item.unit)}><Num value={n} onChange={setN} autoFocus /></Field>
      <Field label={T('ملاحظة')}><Text value={note} onChange={setNote} /></Field>
      {type === 'in' ? <p className="gk-p">{T('ثمن الشراء بينكتب بالحسابات من زر «مصروف».')}</p> : null}
    </Sheet>
  );
}

export default function Materials({ client, data, reload }) {
  const [edit, setEdit] = useState(null);
  const [move, setMove] = useState(null);
  const done = () => { setEdit(null); setMove(null); reload(); };
  return (
    <>
      <div className="gk-row gk-between"><h1>{T('المواد والمخزون')}</h1><Btn tone="main" icon={Plus} onClick={() => setEdit({})}>{T('مادة جديدة')}</Btn></div>
      {data.materials.length ? (
        <div className="gk-list">
          {data.materials.map((m) => {
            const low = m.kind === 'c' && m.stock <= m.min;
            return (
              <div key={m._id} className="gk-line">
                <div><b>{m.name}</b><small>{m.kind === 'c' ? T('سعر الوحدة {0}', eur(m.cost)) : T('معدات')}</small></div>
                <div className="end"><span className="num" dir="ltr">{qty(m.stock)} {m.unit}</span>{low ? <span className="gk-badge red">{T('قرّبت تخلص')}</span> : null}</div>
                <div className="gk-row"><Btn tone="sm" onClick={() => setMove({ item: m, type: 'in' })}>{T('اشترينا')}</Btn><Btn tone="sm" onClick={() => setMove({ item: m, type: 'out' })}>{T('استعملنا')}</Btn><Btn tone="sm ghost" onClick={() => setEdit(m)}>{T('تعديل')}</Btn></div>
              </div>
            );
          })}
        </div>
      ) : <Empty icon={Package}>{T('لسا ما في مواد. ضيف أول مادة، وبتظهر كمان بالنموذج على التاب.')}</Empty>}
      {data.moves.length ? <section className="gk-card"><h2>{T('آخر الحركات')}</h2><ul className="gk-log">{data.moves.slice(0, 40).map((v) => <li key={v._id}><time className="num" dir="ltr">{stamp(v.createdAt)}</time><span>{v.type === 'in' ? T('وارد') : T('صادر')} <b dir="ltr">{qty(v.qty)} {v.unit}</b> {v.name} <span className="gk-mut" dir="auto">{v.note}</span></span></li>)}</ul></section> : null}
      {edit ? <Edit client={client} item={edit._id ? edit : null} onClose={() => setEdit(null)} onSaved={done} /> : null}
      {move ? <Move client={client} {...move} onClose={() => setMove(null)} onSaved={done} /> : null}
    </>
  );
}
