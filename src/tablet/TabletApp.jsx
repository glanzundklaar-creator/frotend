import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Camera, Check, FileText, Plus, Send } from 'lucide-react';
import { makeClient } from '../app/client';
import { dmy, eur, who } from '../app/format';
import { Badge, Brand, Btn, Empty, Host, InstallButton, LangButton, Loading, Problem, Splash, ThemeButton, ask, isInstalled, toast, useLoad, useTheme } from '../app/ui';
import QuoteForm, { blankForm, formOf } from '../app/QuoteForm';
import { OfferSheet, offerPdf, sendOffer } from '../app/Offer';
import { DIR, T } from '../app/lang';
import Scanner from './Scanner';

const TOKEN = 'gk_device';
const DRAFT = 'gk_draft';
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

function readDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT));
    return d && d.form && d.form.customer ? d : null;
  } catch {
    return null;
  }
}
const isTouched = (f) => JSON.stringify({ ...f, serviceDate: '' }) !== JSON.stringify({ ...blankForm(), serviceDate: '' });

function Pair({ client, onToken }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [scan, setScan] = useState(false);
  const connect = async (value) => {
    setBusy(true);
    setError('');
    try {
      onToken((await client.post('/devices/pair', { code: value })).token);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return (
    <div className="gk-solo">
      <img src="/logo.png" alt="Glanz & Klar" />
      <h1>{T('اربط هالجهاز')}</h1>
      <p>{T('افتح لوحة الإدارة، وروح على «الإعدادات» وبعدها «الأجهزة». اضغط «ربط جهاز» وامسح الرمز بالكاميرا. بتعملها مرة وحدة بس.')}</p>
      <Btn tone="main big" icon={Camera} busy={busy} onClick={() => { setError(''); setScan(true); }}>{T('امسح الرمز')}</Btn>
      <p>{T('أو اكتبه بإيدك')}</p>
      <form onSubmit={(e) => { e.preventDefault(); connect(code); }}>
        <input className="gk-in code" dir="ltr" aria-label={T('رمز الربط')} autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={9} placeholder="ABCD2345" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
        {error ? <p role="alert" style={{ color: 'var(--red)', fontWeight: 700 }}>{error}</p> : null}
        <Btn tone="big" type="submit" busy={busy} disabled={code.replace(/[^A-Z0-9]/g, '').length !== 8}>{T('اربط')}</Btn>
      </form>
      {scan ? <Scanner onClose={() => setScan(false)} onCode={(v) => { setScan(false); setCode(v); connect(v); }} /> : null}
    </div>
  );
}

function Saved({ client, offer, onChange, onEdit, onHome, onNew }) {
  const [busy, setBusy] = useState(false);
  const sent = offer.status === 'sent';
  const send = async () => {
    setBusy(true);
    const v = await sendOffer(client, offer);
    setBusy(false);
    if (v) onChange(v);
  };
  return (
    <div className="gk-solo">
      <div className="gk-tick" key={offer.status}>{sent ? <Send size={42} /> : <Check size={52} />}</div>
      <h1>{sent ? T('انبعت للزبون') : T('انحفظ العرض')}</h1>
      <p>{who(offer.customer)} · <span dir="ltr">{offer.number}</span><br /><b className="num" dir="ltr" style={{ fontSize: '1.9rem', color: 'var(--gold)' }}>{eur(offer.calc.gross)}</b></p>
      <p>{sent ? T('وصل العرض على {0}. لما يوافق الزبون بيوصلكم إيميل.', offer.customer.email) : T('العرض لسا ما وصل للزبون. بتقدر تراجعه أو تعدّله قبل ما تبعته.')}</p>
      <div className="gk-row" style={{ justifyContent: 'center' }}>
        {sent ? <Btn tone="main big" icon={Plus} onClick={onNew}>{T('عرض جديد')}</Btn> : <Btn tone="main big" icon={Send} busy={busy} onClick={send}>{T('إرسال للزبون')}</Btn>}
      </div>
      <div className="gk-row" style={{ justifyContent: 'center' }}>
        <Btn icon={FileText} onClick={() => offerPdf(client, offer)}>{T('شوف العرض')}</Btn>
        {sent ? null : <Btn onClick={onEdit}>{T('تعديل')}</Btn>}
        <Btn tone="ghost" onClick={onHome}>{T('كل العروض')}</Btn>
      </div>
    </div>
  );
}

function Home({ client, onNew, onEdit, draft }) {
  const { data, error, reload } = useLoad(() => client.get('/angebote'), [client]);
  const [open, setOpen] = useState('');
  useEffect(() => {
    const f = () => document.visibilityState === 'visible' && reload();
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, [reload]);
  return (
    <div className="gk-wrap">
      <button type="button" className="gk-price" style={{ position: 'static', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', font: 'inherit', textAlign: 'start', width: '100%' }} onClick={onNew}>
        <span><b style={{ fontSize: '1.7rem', color: '#fff', display: 'block' }}>{draft ? T('كمّل العرض المفتوح') : T('عرض جديد')}</b><span className="sub">{draft ? draft.form.customer.name || T('في عرض ما انحفظ لسا') : T('عبّي النموذج، احفظ، وابعت للزبون')}</span></span>
        <Plus size={46} color="#ffd75e" />
      </button>
      <h2>{T('عروض آخر 30 يوم')}</h2>
      {error && !data ? <Problem error={error} onRetry={reload} /> : !data ? <Loading /> : !data.length ? <Empty icon={FileText}>{T('لسا ما في عروض من هالجهاز.')}</Empty> : (
        <div className="gk-list">
          {data.map((a) => (
            <button key={a._id} type="button" className="gk-line" onClick={() => setOpen(a._id)}>
              <div><b>{who(a.customer)}</b><small><span dir="ltr">{a.number}</span> · {dmy(a.date)}</small></div>
              <div className="end"><span className="num" dir="ltr">{eur(a.calc.gross)}</span><Badge status={a.status} /></div>
            </button>
          ))}
        </div>
      )}
      {open ? <OfferSheet client={client} id={open} onClose={() => setOpen('')} onChanged={reload} onEdit={onEdit} /> : null}
    </div>
  );
}

export default function TabletApp() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN) || '');
  const [skip, setSkip] = useState(() => sessionStorage.getItem('gk_skip_install') === '1');
  const [dark, flip] = useTheme();
  const [view, setView] = useState('home');
  const [draft, setDraft] = useState(readDraft);
  const [saved, setSaved] = useState(null);

  const client = useMemo(() => makeClient(() => localStorage.getItem(TOKEN) || '', () => {
    localStorage.removeItem(TOKEN);
    localStorage.removeItem(DRAFT);
    setToken('');
    setDraft(null);
    setView('home');
  }), []);
  const config = useLoad(() => (token ? client.get('/devices/config') : Promise.resolve(null)), [client, token]);

  // What was typed survives a closed app or a lost connection.
  const keep = useCallback((d) => {
    setDraft(d);
    if (d) localStorage.setItem(DRAFT, JSON.stringify(d));
    else localStorage.removeItem(DRAFT);
  }, []);
  const go = (v) => { setView(v); window.scrollTo(0, 0); };

  const start = () => {
    if (!draft) keep({ clientId: newId(), form: blankForm() });
    go('form');
  };
  const edit = async (a) => {
    if (draft && draft.id !== a._id && isTouched(draft.form) && !(await ask({ title: T('في عرض ثاني مفتوح'), text: T('العرض المفتوح لسا ما انحفظ. إذا كمّلت بينمسح.'), ok: T('امسحه وكمّل'), danger: true }))) return;
    keep({ id: a._id, rev: a.rev, number: a.number, form: formOf(a) });
    go('form');
  };
  const save = async (body) => {
    const v = draft.id ? await client.put(`/angebote/${draft.id}`, { ...body, rev: draft.rev }) : await client.post('/angebote', { ...body, clientId: draft.clientId });
    keep(null);
    setSaved(v);
    go('saved');
    config.reload();
  };
  const leave = async () => {
    if (!isTouched(draft.form)) keep(null);
    else {
      const v = await ask({ title: T('شو نعمل بالعرض؟'), text: T('لسا ما انحفظ.'), choices: [{ label: T('خلّيه مفتوح'), value: 'keep', tone: 'main' }, { label: T('امسحه'), value: 'drop', tone: 'danger' }] });
      if (!v) return;
      if (v === 'drop') {
        keep(null);
        toast(T('انمسح'));
      }
    }
    go('home');
  };

  let body;
  if (!token && !isInstalled() && !skip) {
    body = (
      <div className="gk-solo">
        <img src="/logo.png" alt="Glanz & Klar" />
        <h1>{T('أهلاً فيك')}</h1>
        <p>{T('ثبّت التطبيق على الجهاز، وبيصير يفتح لحاله متل أي تطبيق. بعد التثبيت افتحه من الشاشة الرئيسية واربطه بالرمز.')}</p>
        <InstallButton big />
        <Btn tone="ghost" onClick={() => { sessionStorage.setItem('gk_skip_install', '1'); setSkip(true); }}>{T('كمّل بدون تثبيت')}</Btn>
      </div>
    );
  } else if (!token) body = <Pair client={client} onToken={(t) => { localStorage.setItem(TOKEN, t); setToken(t); }} />;
  else if (!config.data) body = <div className="gk-wrap">{config.error ? <Problem error={config.error} onRetry={config.reload} /> : <Loading />}</div>;
  else if (view === 'form' && draft) {
    body = (
      <div className="gk-wrap">
        <div className="gk-row"><button type="button" className="gk-ic" aria-label={T('رجوع')} onClick={leave}><ArrowRight size={20} /></button><h1>{draft.number ? T('تعديل {0}', draft.number) : T('عرض جديد')}</h1></div>
        <QuoteForm client={client} config={config.data} value={draft.form} onChange={(form) => keep({ ...draft, form })} onSave={save} saveLabel={draft.id ? T('حفظ التعديل') : T('حفظ العرض')} />
      </div>
    );
  } else if (view === 'saved' && saved) body = <Saved client={client} offer={saved} onChange={setSaved} onEdit={() => edit(saved)} onHome={() => go('home')} onNew={start} />;
  else body = <Home client={client} onNew={start} onEdit={edit} draft={draft} />;

  return (
    <div className="gk-app" dir={DIR}>
      <header className="gk-top"><Brand sub={config.data?.device?.name || T('العروض')} /><div className="gk-row">{token ? <InstallButton /> : null}<LangButton /><ThemeButton dark={dark} onClick={flip} /></div></header>
      <main>{body}</main>
      <Host />
      <Splash />
    </div>
  );
}
