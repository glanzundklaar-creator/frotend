import { useEffect, useRef, useState } from 'react';
import { Briefcase, Building2, CalendarCheck, House, MapPin, MessageSquareText, Package, Save, Sparkles, SquarePlus, UserRound } from 'lucide-react';
import { eur, qty, toNum, today } from './format';
import { Btn, Field, Money, Num, Stepper, Text, Toggle } from './ui';
import { LANG, T, lineOf, nameOf } from './lang';

export const blankForm = () => ({
  customer: { kind: 'private', company: '', name: '', street: '', zip: '', city: 'Bautzen', phone: '', email: '' },
  prop: '', service: '', area: '', floors: '', apts: '', elev: false, rooms: '', baths: '', addr: '', serviceDate: today(),
  extras: {}, mats: {}, discount: '', note: '', internalNote: '', contract: { on: false, perWeek: 1, months: 0 }
});

export const formOf = (a) => ({ ...blankForm(), ...a.input, customer: { ...a.customer }, contract: { perWeek: 1, months: 0, ...a.input.contract } });

const numbers = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, toNum(v)]).filter(([, v]) => v > 0));
export const payload = (f) => ({
  ...f,
  ...Object.fromEntries(['area', 'floors', 'apts', 'rooms', 'baths', 'discount'].map((k) => [k, toNum(f[k])])),
  extras: numbers(f.extras),
  mats: numbers(f.mats),
  contract: { on: f.contract.on, perWeek: toNum(f.contract.perWeek) || 1, months: toNum(f.contract.months) }
});

const Choice = ({ list, value, onPick, note, label }) => (
  <div className="gk-opts" role="radiogroup" aria-label={label}>
    {list.map((x) => (
      <button key={x.id} type="button" className="gk-opt" role="radio" aria-checked={value === x.id} onClick={() => onPick(x.id)}>
        <b>{nameOf(x)}</b><small>{note(x)}</small>
      </button>
    ))}
  </div>
);

const Items = ({ list, value, onChange }) => (
  <div className="gk-items">
    {list.map((x) => (
      <div key={x.id} className={`gk-item ${toNum(value[x.id]) ? 'on' : ''}`}>
        <div><b>{x.title}</b><small>{x.note}</small></div>
        <Stepper label={x.title} value={value[x.id]} onChange={(v) => onChange({ ...value, [x.id]: v })} />
      </div>
    ))}
  </div>
);

export default function QuoteForm({ client, config, value: f, onChange, onSave, saveLabel = T('حفظ العرض') }) {
  const [price, setPrice] = useState(null);
  const [wait, setWait] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const nameRef = useRef(null);
  const mailRef = useRef(null);

  const set = (part) => { setErr(''); onChange({ ...f, ...part }); };
  const setC = (part) => set({ customer: { ...f.customer, ...part } });
  const prop = config.props.find((p) => p.id === f.prop) || config.props[0];
  const service = config.services.find((s) => s.id === f.service) || config.services[0];
  const byFloor = prop.mode === 'floor';
  const building = byFloor || prop.det === 'bld';
  const business = f.customer.kind === 'business';

  // The price always comes from the server, so tablet, mail and invoice can never differ.
  const wish = JSON.stringify({ ...payload(f), prop: prop.id, service: service.id, customer: undefined, note: undefined, internalNote: undefined, addr: undefined, mats: undefined, serviceDate: undefined });
  useEffect(() => {
    const w = JSON.parse(wish);
    if (!(w.prop && (byFloor ? w.floors : w.area)) && !Object.keys(w.extras).length) {
      setPrice(null);
      setWait(false);
      return undefined;
    }
    let alive = true;
    setWait(true);
    const t = setTimeout(async () => {
      try {
        const p = await client.post('/angebote/preview', w);
        if (alive) setPrice(p);
      } catch (e) {
        if (alive) { setPrice(null); setErr(e.message); }
      } finally {
        if (alive) setWait(false);
      }
    }, 300);
    return () => { alive = false; clearTimeout(t); };
  }, [wish, client, byFloor]);

  const save = async () => {
    const lack = !f.customer.name.trim() ? [nameRef, T('اكتب اسم الزبون.')] : !f.customer.email.trim() ? [mailRef, T('اكتب إيميل الزبون.')] : !/^\S+@\S+\.[A-Za-z]{2,}$/.test(f.customer.email.trim()) ? [mailRef, T('الإيميل مكتوب غلط.')] : null;
    if (lack) {
      setErr(lack[1]);
      lack[0].current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      lack[0].current?.querySelector('input')?.focus({ preventScroll: true });
      return;
    }
    setBusy(true);
    setErr('');
    try {
      await onSave({ ...payload(f), prop: prop.id, service: service.id });
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  };

  const c = price?.calc;
  const m = price?.monthly;
  const latin = { autoComplete: 'off', autoCorrect: 'off', spellCheck: false };
  return (
    <div className="gk-form">
      <div className="gk-form-main">
        <section className="gk-card">
          <h2><UserRound size={20} /> {T('الزبون')}</h2>
          <div className="gk-opts" role="radiogroup" aria-label={T('نوع الزبون')} style={{ marginBottom: 14 }}>
            <button type="button" className="gk-opt" role="radio" aria-checked={!business} onClick={() => setC({ kind: 'private', company: '' })}><b><House size={17} style={{ display: 'inline', verticalAlign: '-2px' }} /> {T('شخصي')}</b><small>{T('إله حق إلغاء 14 يوم')}</small></button>
            <button type="button" className="gk-opt" role="radio" aria-checked={business} onClick={() => setC({ kind: 'business' })}><b><Briefcase size={17} style={{ display: 'inline', verticalAlign: '-2px' }} /> {T('شركة')}</b><small>{T('مكتب، عيادة، محل…')}</small></button>
          </div>
          <div className="gk-grid">
            {business ? <Field label={T('اسم الشركة')} wide><Text {...latin} value={f.customer.company} onChange={(v) => setC({ company: v })} /></Field> : null}
            <div className="wide" ref={nameRef}><Field label={business ? T('اسم الشخص المسؤول') : T('الاسم الكامل')} hint={T('بأحرف لاتينية، لأنه بيطلع على الورق')}><Text {...latin} value={f.customer.name} onChange={(v) => setC({ name: v })} /></Field></div>
            <Field label={T('الشارع ورقم البيت')} wide><Text {...latin} value={f.customer.street} onChange={(v) => setC({ street: v })} /></Field>
            <Field label={T('الرمز البريدي (PLZ)')}><Num whole maxLength={5} value={f.customer.zip} onChange={(v) => setC({ zip: v })} /></Field>
            <Field label={T('المدينة')}><Text {...latin} value={f.customer.city} onChange={(v) => setC({ city: v })} /></Field>
            <Field label={T('الهاتف')}><Text {...latin} type="tel" dir="ltr" value={f.customer.phone} onChange={(v) => setC({ phone: v })} /></Field>
            <div ref={mailRef}><Field label={`${T('الإيميل')} *`} hint={T('لهون بينبعت العرض')}><Text {...latin} type="email" inputMode="email" autoCapitalize="none" dir="ltr" value={f.customer.email} onChange={(v) => setC({ email: v })} /></Field></div>
          </div>
        </section>

        <section className="gk-card">
          <h2><Building2 size={20} /> {T('نوع العقار')}</h2>
          <Choice label={T('نوع العقار')} list={config.props} value={prop.id} onPick={(id) => set({ prop: id })} note={(p) => (p.mode === 'floor' ? <><span className="num" dir="ltr">{eur(p.rate)}</span> {T('لكل طابق')}</> : LANG !== 'de' && <span dir="ltr">{p.de}</span>)} />
        </section>

        {byFloor ? null : (
          <section className="gk-card">
            <h2><Sparkles size={20} /> {T('نوع التنظيف')}</h2>
            <Choice label={T('نوع التنظيف')} list={config.services} value={service.id} onPick={(id) => set({ service: id })} note={(s) => <><span className="num" dir="ltr">{eur(s.rate)}</span> {T('لكل م²')}</>} />
          </section>
        )}

        <section className="gk-card">
          <h2><MapPin size={20} /> {T('المكان والموعد')}</h2>
          <div className="gk-grid">
            {byFloor ? null : <Field label={T('المساحة (م²)')}><Num value={f.area} onChange={(v) => set({ area: v })} /></Field>}
            {building ? (
              <>
                <Field label={T('عدد الطوابق')}><Num whole value={f.floors} onChange={(v) => set({ floors: v })} /></Field>
                <Field label={T('عدد الشقق')}><Num whole value={f.apts} onChange={(v) => set({ apts: v })} /></Field>
                <div style={{ alignSelf: 'end' }}><Toggle checked={f.elev} onChange={(v) => set({ elev: v })}>{T('في مصعد')}</Toggle></div>
              </>
            ) : (
              <>
                <Field label={T('عدد الغرف')}><Num whole value={f.rooms} onChange={(v) => set({ rooms: v })} /></Field>
                <Field label={T('عدد الحمامات')}><Num whole value={f.baths} onChange={(v) => set({ baths: v })} /></Field>
              </>
            )}
            <Field label={T('تاريخ التنفيذ')}><input className="gk-in" type="date" dir="ltr" value={f.serviceDate} onChange={(e) => set({ serviceDate: e.target.value })} /></Field>
            <Field label={T('عنوان التنظيف، إذا بيختلف عن عنوان الزبون')} wide><Text {...latin} value={f.addr} onChange={(v) => set({ addr: v })} /></Field>
          </div>
        </section>

        <section className="gk-card">
          <h2><SquarePlus size={20} /> {T('إضافات')}</h2>
          <Items value={f.extras} onChange={(extras) => set({ extras })} list={config.extras.map((e) => ({ id: e.id, title: nameOf(e), note: <span className="num" dir="ltr">{eur(e.price)}</span> }))} />
        </section>

        <section className="gk-card">
          <h2><CalendarCheck size={20} /> {T('عقد دائم')}</h2>
          <Toggle checked={f.contract.on} onChange={(on) => set({ contract: { ...f.contract, on } })}>{T('الزبون بده تنظيف منتظم بعقد')}</Toggle>
          {f.contract.on ? (
            <div className="gk-grid" style={{ marginTop: 12 }}>
              <Field label={T('كم مرة بالأسبوع (1–7)')}><Num whole value={f.contract.perWeek} onChange={(v) => set({ contract: { ...f.contract, perWeek: v } })} /></Field>
              <Field label={T('المدة الأولى بالأشهر')} hint={T('0 = مفتوح من البداية')}><Num whole value={f.contract.months} onChange={(v) => set({ contract: { ...f.contract, months: v } })} /></Field>
            </div>
          ) : null}
        </section>

        {config.materials.length ? (
          <section className="gk-card">
            <h2><Package size={20} /> {T('المواد المستخدمة')} <small className="gk-mut">{T('(داخلي، ما بيشوفها الزبون)')}</small></h2>
            <Items value={f.mats} onChange={(mats) => set({ mats })} list={config.materials.map((x) => ({ id: x.id, title: x.name, note: `${x.kind === 'c' ? T('بالمخزون') : T('معدات')}: ${qty(x.stock)} ${x.unit}` }))} />
          </section>
        ) : null}

        <section className="gk-card">
          <h2><MessageSquareText size={20} /> {T('خصم وملاحظات')}</h2>
          <div className="gk-grid">
            <Field label={T('خصم (%)')}><Num value={f.discount} onChange={(v) => set({ discount: v })} /></Field>
            <Field label={T('ملاحظة للزبون (بالألماني)')} wide><Text {...latin} area value={f.note} onChange={(v) => set({ note: v })} /></Field>
            <Field label={T('ملاحظة داخلية')} hint={T('ما بيشوفها الزبون')} wide><Text area value={f.internalNote} onChange={(v) => set({ internalNote: v })} /></Field>
          </div>
        </section>
      </div>

      <aside className={`gk-price ${wait ? 'wait' : ''}`} aria-label={T('السعر')}>
        <div>
          <span className="sub">{T('المجموع للزبون')}</span>
          <b className="big"><Money value={c?.gross || 0} /></b>
          <span className="sub">{!c ? T('اكتب المساحة ليطلع السعر') : config.klein ? T('بدون ضريبة') : T('شامل ضريبة {0}%', qty(c.vatRate))}</span>
        </div>
        {c ? (
          <ul>
            {c.lines.map((l) => <li key={l.desc}><span>{lineOf(l)}</span><span className="num" dir="ltr">{eur(l.total)}</span></li>)}
            {c.disc > 0 ? <li className="red"><span>{T('خصم')} {qty(c.discPct)}%</span><span className="num" dir="ltr">−{eur(c.disc)}</span></li> : null}
          </ul>
        ) : null}
        {m ? <div className="month"><span className="sub">{T('بالشهر')}</span><b className="num" dir="ltr">{eur(m.gross)}</b><small className="sub">{qty(m.vpm)} {T('زيارة بالشهر تقريباً')}</small></div> : null}
        {err ? <p className="err" role="alert">{err}</p> : null}
        <Btn tone="main" icon={Save} busy={busy} onClick={save}>{saveLabel}</Btn>
      </aside>
    </div>
  );
}
