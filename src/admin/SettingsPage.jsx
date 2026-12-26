import { useState } from 'react';
import { Building, Plus, Save, SlidersHorizontal, Tablet, Trash2, Unplug } from 'lucide-react';
import { DEVICE, stamp, toNum } from '../app/format';
import { Btn, Empty, Field, Loading, Num, Problem, Sheet, Text, Toggle, ask, attempt, useLoad } from '../app/ui';
import { T, nameOf } from '../app/lang';
import { pairingLink } from '../app/pairing';
import QrCode from './QrCode';

const COMPANY = [
  ['name', T('اسم الشركة')], ['owner', T('اسم صاحب الشركة'), T('لازم يظهر على الفواتير وصفحة Impressum')], ['register', T('رقم السجل التجاري'), T('بس إذا الشركة مسجّلة')],
  ['street', T('الشارع والرقم')], ['zip', T('الرمز البريدي')], ['city', T('المدينة')], ['phone', T('الهاتف')], ['email', T('إيميل الشركة للزباين')], ['web', T('الموقع')],
  ['taxNo', T('الرقم الضريبي (Steuernummer)')], ['bank', T('اسم البنك')], ['holder', T('صاحب الحساب'), T('الاسم متل ما هو بالبنك')], ['iban', 'IBAN'], ['bic', 'BIC']
];
const MISSING = { owner: T('اسم صاحب الشركة'), taxNo: T('الرقم الضريبي'), iban: 'IBAN', name: T('اسم الشركة'), street: T('الشارع'), zip: T('الرمز البريدي'), city: T('المدينة') };

function Company({ client, settings, reload }) {
  const [c, setC] = useState(settings.company);
  const [notify, setNotify] = useState(settings.notifyEmail);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    const v = await attempt(() => client.put('/settings', { company: c, notifyEmail: notify }), T('انحفظت البيانات'));
    setBusy(false);
    if (v) { setC(v.company); reload(); }
  };
  return (
    <section className="gk-card">
      <h2><Building size={20} /> {T('بيانات الشركة')}</h2>
      <div className="gk-grid">
        {COMPANY.map(([k, label, hint]) => <Field key={k} label={label} hint={hint}><Text value={c[k]} dir={['phone', 'email', 'web', 'iban', 'bic', 'taxNo', 'zip'].includes(k) ? 'ltr' : 'auto'} onChange={(v) => setC({ ...c, [k]: v })} /></Field>)}
        <Field label={T('وين توصل إشعارات القبول والتعديل')} hint={T('الإيميل اللي بتفتحه كل يوم. الزبون ما بيشوفه.')} wide><Text type="email" dir="ltr" value={notify} onChange={setNotify} /></Field>
      </div>
      <div style={{ marginTop: 16 }}><Btn tone="main" icon={Save} busy={busy} onClick={save}>{T('حفظ')}</Btn></div>
    </section>
  );
}

function PriceList({ title, list, onChange, price, priceLabel, fresh }) {
  const set = (i, part) => onChange(list.map((x, n) => (n === i ? { ...x, ...part } : x)));
  return (
    <div className="gk-edit">
      <h3>{title}</h3>
      {list.map((x, i) => {
        const key = price(x);
        return (
          <div key={x.id || i}>
            <Field label={T('بالألماني (على ورق الزبون)')}><Text dir="ltr" value={x.de} onChange={(de) => set(i, { de })} /></Field>
            <Field label={T('بالعربي')}><Text dir="rtl" value={x.ar} onChange={(ar) => set(i, { ar })} /></Field>
            <Field label={T('بالإنجليزي')}><Text dir="ltr" value={x.en} onChange={(en) => set(i, { en })} /></Field>
            <Field label={priceLabel(x)}><Num value={x[key]} onChange={(v) => set(i, { [key]: v })} /></Field>
            <button type="button" className="gk-ic" aria-label={T('حذف {0}', nameOf(x))} onClick={async () => { if (await ask({ title: T('حذف «{0}»؟', nameOf(x) || T('بدون اسم')), text: T('العروض القديمة ما بتتغير.'), ok: T('احذف'), danger: true })) onChange(list.filter((_, n) => n !== i)); }}><Trash2 size={18} /></button>
          </div>
        );
      })}
      <div style={{ display: 'block' }}><Btn tone="sm" icon={Plus} onClick={() => onChange([...list, { ...fresh, id: `n${crypto.randomUUID().slice(0, 8)}`, ar: '', de: '', en: '' }])}>{T('إضافة')}</Btn></div>
    </div>
  );
}

function Prices({ client, settings, reload }) {
  const [s, setS] = useState(settings);
  const [busy, setBusy] = useState(false);
  const num = (list, k) => list.map((x) => (x[k] === undefined ? x : { ...x, [k]: toNum(x[k]) }));
  const save = async () => {
    setBusy(true);
    const body = {
      klein: s.klein,
      ...Object.fromEntries(['vat', 'minOrder', 'anfahrt', 'payDays', 'offerDays'].map((k) => [k, toNum(s[k])])),
      props: num(num(s.props, 'factor'), 'rate'),
      services: num(s.services, 'rate'),
      extras: num(s.extras, 'price')
    };
    const v = await attempt(() => client.put('/settings', body), T('انحفظت الأسعار'));
    setBusy(false);
    if (v) { setS(v); reload(); }
  };
  return (
    <section className="gk-card" style={{ display: 'grid', gap: 22 }}>
      <h2 style={{ margin: 0 }}><SlidersHorizontal size={20} /> {T('الأسعار')}</h2>
      <div className="gk-grid">
        <Field label={T('أقل مبلغ للطلب (€)')}><Num value={s.minOrder} onChange={(v) => setS({ ...s, minOrder: v })} /></Field>
        <Field label={T('رسوم التنقل (€)')} hint={T('0 = بدون')}><Num value={s.anfahrt} onChange={(v) => setS({ ...s, anfahrt: v })} /></Field>
        <Field label={T('كم يوم للدفع')}><Num whole value={s.payDays} onChange={(v) => setS({ ...s, payDays: v })} /></Field>
        <Field label={T('كم يوم بيضل العرض صالح')}><Num whole value={s.offerDays} onChange={(v) => setS({ ...s, offerDays: v })} /></Field>
        <div className="wide"><Toggle checked={s.klein} onChange={(klein) => setS({ ...s, klein })}>{T('بدون ضريبة (Kleinunternehmer §19)')}</Toggle></div>
        {s.klein ? null : <Field label={T('الضريبة (%)')}><Num value={s.vat} onChange={(v) => setS({ ...s, vat: v })} /></Field>}
      </div>
      <PriceList title={T('أنواع التنظيف')} list={s.services} onChange={(services) => setS({ ...s, services })} price={() => 'rate'} priceLabel={() => T('€ لكل م²')} fresh={{ rate: 0 }} />
      <PriceList title={T('أنواع العقارات')} list={s.props} onChange={(props) => setS({ ...s, props })} price={(x) => (x.mode === 'floor' ? 'rate' : 'factor')} priceLabel={(x) => (x.mode === 'floor' ? T('€ لكل طابق') : T('ضرب السعر بـ'))} fresh={{ mode: 'area', factor: 1 }} />
      <PriceList title={T('الإضافات')} list={s.extras} onChange={(extras) => setS({ ...s, extras })} price={() => 'price'} priceLabel={() => T('السعر €')} fresh={{ price: 0 }} />
      <div><Btn tone="main" icon={Save} busy={busy} onClick={save}>{T('حفظ الأسعار')}</Btn></div>
    </section>
  );
}

function Devices({ client }) {
  const { data, error, reload } = useLoad(() => client.get('/devices'), [client]);
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ name: '', kind: 'ipad' });
  const [code, setCode] = useState(null);
  const create = async () => {
    const v = await attempt(() => client.post('/devices', f));
    if (v) { setAdding(false); setCode(v); reload(); }
  };
  const remove = async (d) => {
    if ((await ask({ title: T('فصل {0}؟', d.name), text: T('الجهاز ما بيقدر يدخل بعدها إلا برمز جديد. عروضه بتضل محفوظة.'), ok: T('افصله'), danger: true })) && (await attempt(() => client.del(`/devices/${d.id}`), T('انفصل الجهاز')))) reload();
  };
  return (
    <section className="gk-card">
      <h2><Tablet size={20} /> {T('الأجهزة')}</h2>
      <p className="gk-p" style={{ marginBottom: 14 }}>{T('الجهاز المربوط بيقدر يعمل عروض ويبعتها بس. ما بيشوف الحسابات وما بيحذف شي.')}</p>
      {error && !data ? <Problem error={error} onRetry={reload} /> : !data ? <Loading /> : data.length ? (
        <div className="gk-list">{data.map((d) => <div key={d.id} className="gk-line"><div><b>{d.name}</b><small>{DEVICE[d.kind]} · {d.connected ? T('آخر استعمال {0}', stamp(d.lastSeenAt)) : T('لسا ما ارتبط')}</small></div><button type="button" className="gk-ic" aria-label={T('فصل {0}', d.name)} onClick={() => remove(d)}><Unplug size={18} /></button></div>)}</div>
      ) : <Empty icon={Tablet}>{T('لسا ما في أجهزة مربوطة.')}</Empty>}
      <div style={{ marginTop: 14 }}><Btn tone="main" icon={Plus} onClick={() => { setF({ name: '', kind: 'ipad' }); setAdding(true); }}>{T('ربط جهاز')}</Btn></div>
      {adding ? (
        <Sheet title={T('ربط جهاز')} onClose={() => setAdding(false)} foot={<Btn tone="main" onClick={create}>{T('طلّع الرمز')}</Btn>}>
          <Field label={T('اسم الجهاز')}><Text value={f.name} placeholder={T('آيباد الشركة')} onChange={(name) => setF({ ...f, name })} /></Field>
          <Field label={T('النوع')}><select className="gk-in" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>{Object.entries(DEVICE).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></Field>
        </Sheet>
      ) : null}
      {code ? (
        <Sheet title={T('رمز {0}', code.name)} onClose={() => { setCode(null); reload(); }}>
          <QrCode text={pairingLink(code.code)} label={T('رمز الربط')} />
          <ol className="gk-steps">
            <li>{T('امسحه بكاميرا الجهاز العادية، وثبّت التطبيق من الصفحة اللي بتفتح.')}</li>
            <li>{T('افتح التطبيق من الشاشة الرئيسية، واضغط «امسح الرمز»، وامسحه مرة ثانية.')}</li>
          </ol>
          <p className="gk-p">{T('بدون كاميرا: افتح')} <b dir="ltr">{window.location.host}/tablet.html</b> {T('واكتب هالرمز:')}</p>
          <div className="gk-code" dir="ltr">{code.code}</div>
          <p className="gk-p">{T('الرمز بيشتغل مرة وحدة، وبيخلص بعد')} {code.minutes} {T('دقيقة.')}</p>
        </Sheet>
      ) : null}
    </section>
  );
}

export default function SettingsPage({ client, data, reload }) {
  const s = data.settings;
  return (
    <>
      <h1>{T('الإعدادات')}</h1>
      {s.missing.length ? <div className="gk-note"><p><b>{T('ناقص:')}</b> {s.missing.map((k) => MISSING[k]).join(T('، '))}.</p><p>{T('الفاتورة ما بتطلع قبل ما تكتب الرقم الضريبي وIBAN.')}</p></div> : null}
      <Company client={client} settings={s} reload={reload} />
      <Devices client={client} />
      <Prices client={client} settings={s} reload={reload} />
    </>
  );
}
