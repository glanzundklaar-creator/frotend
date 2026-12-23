import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, LoaderCircle, Minus, Moon, Plus, Printer, Share2, Smartphone, Sun, X } from 'lucide-react';
import { STATUS, buzz, eur, latinDigits, toNum } from './format';
import { DIR, LANG, LANGS, T, setLang, unsaved } from './lang';

/* ---------- small pieces ---------- */
export function Btn({ children, icon: Icon, tone = '', busy, className = '', onClick, ...rest }) {
  return (
    <button type="button" {...rest} className={`gk-btn ${tone} ${className}`} disabled={busy || rest.disabled} onClick={(e) => { buzz(); onClick?.(e); }}>
      {busy ? <LoaderCircle className="gk-spin" size={18} /> : Icon ? <Icon size={18} aria-hidden /> : null}
      {children ? <span>{children}</span> : null}
    </button>
  );
}

export function Field({ label, hint, wide, children }) {
  return (
    <label className={`gk-f ${wide ? 'wide' : ''}`}>
      <span>{label}</span>
      {children}
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

export function Text({ value, onChange, area, ...rest }) {
  const Tag = area ? 'textarea' : 'input';
  return <Tag className="gk-in" dir="auto" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />;
}

export const Num = ({ value, onChange, whole, ...rest }) => (
  <input className="gk-in num" dir="ltr" inputMode={whole ? 'numeric' : 'decimal'} value={value ?? ''} onFocus={(e) => e.target.select()} onChange={(e) => onChange(latinDigits(e.target.value).replace(whole ? /[^\d]/g : /[^\d.,]/g, ''))} {...rest} />
);

export function Stepper({ value, onChange, label, max = 999 }) {
  const n = toNum(value);
  const set = (v) => { buzz(); onChange(Math.min(max, Math.max(0, v))); };
  return (
    <div className="gk-step">
      <button type="button" aria-label={T('أنقص {0}', label)} onClick={() => set(n - 1)} disabled={n <= 0}><Minus size={18} /></button>
      <input dir="ltr" inputMode="decimal" aria-label={label} value={value || 0} onFocus={(e) => e.target.select()} onChange={(e) => onChange(latinDigits(e.target.value).replace(/[^\d.,]/g, ''))} />
      <button type="button" aria-label={T('زِد {0}', label)} onClick={() => set(n + 1)}><Plus size={18} /></button>
    </div>
  );
}

export function Toggle({ checked, onChange, children }) {
  return (
    <label className="gk-toggle">
      <input type="checkbox" role="switch" checked={!!checked} onChange={(e) => { buzz(); onChange(e.target.checked); }} />
      <i aria-hidden />
      <span>{children}</span>
    </label>
  );
}

export function Badge({ status }) {
  const [text, tone] = STATUS[status] || [status, 'mute'];
  return <span className={`gk-badge ${tone}`}>{text}</span>;
}

export const Loading = () => <div className="gk-empty"><LoaderCircle className="gk-spin" size={28} /><p>{T('لحظة، عم نجيب المعلومات…')}</p></div>;
export const Empty = ({ icon: Icon, children }) => <div className="gk-empty">{Icon ? <Icon size={34} /> : null}<p>{children}</p></div>;
export const Problem = ({ error, onRetry }) => <div className="gk-empty bad"><p>{error}</p>{onRetry ? <Btn onClick={onRetry}>{T('جرّب مرة ثانية')}</Btn> : null}</div>;

// The amount counts up to its new value, so a change is easy to notice.
export function Money({ value }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = value;
      setShown(value);
      return undefined;
    }
    let id;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 380);
      from.current = start + (value - start) * (1 - (1 - p) ** 3);
      setShown(from.current);
      if (p < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    // A hidden page gets no frames; the correct amount must be there anyway.
    const end = setTimeout(() => { from.current = value; setShown(value); }, 450);
    return () => { cancelAnimationFrame(id); clearTimeout(end); };
  }, [value]);
  return <span className="num" dir="ltr">{eur(shown)}</span>;
}

/* ---------- loading data ---------- */
export function useLoad(fn, deps) {
  const [state, setState] = useState({ data: null, error: '' });
  const run = useRef(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(async () => {
    const mine = ++run.current;
    try {
      const data = await fn();
      if (mine === run.current) setState({ data, error: '' });
    } catch (e) {
      if (mine === run.current) setState((s) => ({ ...s, error: e.message }));
    }
  }, deps);
  useEffect(() => {
    load();
    return () => { run.current++; };
  }, [load]);
  return { ...state, reload: load };
}

/* ---------- messages, questions and PDF, available everywhere ---------- */
let host = null;
export const toast = (text, tone = 'ok') => host?.toast({ text, tone, id: Date.now() });
export const ask = (q) => new Promise((done) => host.ask({ ...q, done }));
export const showPdf = (load, name) => host.pdf({ load, name });

// Runs an action, shows its problem as a message and tells whether it worked.
export async function attempt(fn, okText) {
  try {
    const v = await fn();
    if (okText) toast(okText);
    buzz(18);
    return v === undefined ? true : v;
  } catch (e) {
    toast(e.message, 'bad');
    buzz([30, 40, 30]);
    return null;
  }
}

export function Sheet({ title, onClose, children, wide, foot }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const before = document.activeElement;
    ref.current?.focus();
    const key = (e) => {
      const all = document.querySelectorAll('.gk-sheet');
      if (e.key === 'Escape' && all[all.length - 1] === ref.current) close.current();
    };
    document.addEventListener('keydown', key);
    document.body.classList.add('gk-lock');
    return () => {
      document.removeEventListener('keydown', key);
      if (!document.querySelector('.gk-sheet')) document.body.classList.remove('gk-lock');
      before?.focus?.();
    };
  }, []);
  return createPortal(
    <div className="gk gk-back" dir={DIR} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`gk-sheet ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <header><h2>{title}</h2><button type="button" className="gk-ic" aria-label={T('إغلاق')} onClick={onClose}><X size={20} /></button></header>
        <div className="gk-sheet-b">{children}</div>
        {foot ? <footer>{foot}</footer> : null}
      </div>
    </div>,
    document.body
  );
}

function Question({ q, onDone }) {
  const [value, setValue] = useState(q.value ?? '');
  const end = (v) => { q.done(v); onDone(); };
  const choices = q.choices || [{ label: q.ok || T('نعم'), value: true, tone: q.danger ? 'danger' : 'main' }];
  return (
    <Sheet
      title={q.title}
      onClose={() => end(null)}
      foot={<>{choices.map((c) => <Btn key={c.label} tone={c.tone || ''} onClick={() => end(q.input ? value : c.value)}>{c.label}</Btn>)}<Btn tone="ghost" onClick={() => end(null)}>{T('رجوع')}</Btn></>}
    >
      {q.text ? <p className="gk-p">{q.text}</p> : null}
      {q.input ? <Field label={q.label}><input className="gk-in" type={q.input} dir="ltr" value={value} onChange={(e) => setValue(e.target.value)} /></Field> : null}
    </Sheet>
  );
}

function PdfSheet({ load, name, onClose }) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const frame = useRef(null);
  useEffect(() => {
    let url = '';
    let alive = true;
    load().then((blob) => {
      if (!alive) return;
      const f = new File([blob], name, { type: 'application/pdf' });
      url = URL.createObjectURL(f);
      setFile({ f, url });
    }, (e) => alive && setError(e.message));
    return () => { alive = false; if (url) URL.revokeObjectURL(url); };
  }, [load, name]);
  const canShare = file && navigator.canShare?.({ files: [file.f] });
  const touch = navigator.maxTouchPoints > 1;
  const save = () => {
    const a = document.createElement('a');
    a.href = file.url;
    a.download = name;
    a.click();
  };
  const print = () => {
    // Tablets print a PDF through their share menu, computers print it directly.
    if (touch && canShare) return navigator.share({ files: [file.f] }).catch(() => {});
    try {
      frame.current.contentWindow.focus();
      return frame.current.contentWindow.print();
    } catch {
      return save();
    }
  };
  return (
    <Sheet
      wide
      title={name}
      onClose={onClose}
      foot={file ? <><Btn tone="main" icon={Printer} onClick={print}>{T('طباعة')}</Btn>{canShare ? <Btn icon={Share2} onClick={() => navigator.share({ files: [file.f] }).catch(() => {})}>{T('مشاركة')}</Btn> : null}<Btn icon={Download} onClick={save}>{T('تنزيل')}</Btn></> : null}
    >
      {error ? <Problem error={error} /> : file ? <iframe ref={frame} className="gk-pdf" title={name} src={file.url} /> : <Loading />}
    </Sheet>
  );
}

export function Host() {
  const [msg, setMsg] = useState(null);
  const [q, setQ] = useState(null);
  const [pdf, setPdf] = useState(null);
  useEffect(() => {
    host = { toast: setMsg, ask: setQ, pdf: setPdf };
    return () => { host = null; };
  }, []);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => setMsg(null), msg.tone === 'bad' ? 6500 : 3200);
    return () => clearTimeout(t);
  }, [msg]);
  return (
    <>
      {pdf ? <PdfSheet {...pdf} onClose={() => setPdf(null)} /> : null}
      {q ? <Question q={q} onDone={() => setQ(null)} /> : null}
      {createPortal(<div className="gk gk-toasts" dir={DIR} role="status" aria-live="polite">{msg ? <div key={msg.id} className={`gk-toast ${msg.tone}`}>{msg.text}</div> : null}</div>, document.body)}
    </>
  );
}

/* ---------- app frame: splash, theme, install ---------- */
export const Brand = ({ sub }) => (
  <div className="gk-brand">
    <img src="/logo.png" alt="" width="46" height="46" />
    <div><b dir="ltr">GLANZ <i>&amp; KLAR</i></b><span>{sub}</span></div>
  </div>
);

export function Splash() {
  const [stage, setStage] = useState(() => (sessionStorage.getItem('gk_no_splash') ? 'gone' : 'on'));
  useEffect(() => {
    sessionStorage.removeItem('gk_no_splash');
    if (stage === 'gone') return undefined;
    const a = setTimeout(() => setStage('off'), 1700);
    const b = setTimeout(() => setStage('gone'), 2250);
    return () => { clearTimeout(a); clearTimeout(b); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (stage === 'gone') return null;
  return (
    <div className={`gk gk-splash ${stage}`} aria-hidden>
      <div className="gk-splash-logo"><img src="/icon-512.png" alt="" /><i /></div>
      <b dir="ltr">GLANZ <i>&amp; KLAR</i></b>
      <span dir="ltr">Dienstleistung · Bautzen</span>
    </div>
  );
}

export function useTheme() {
  const [dark, setDark] = useState(() => localStorage.getItem('gk_theme') !== 'light');
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('gk_theme', dark ? 'dark' : 'light');
  }, [dark]);
  return [dark, () => setDark((d) => !d)];
}
export const ThemeButton = ({ dark, onClick }) => <button type="button" className="gk-ic" aria-label={dark ? T('وضع فاتح') : T('وضع داكن')} onClick={onClick}>{dark ? <Sun size={20} /> : <Moon size={20} />}</button>;

export function LangButton() {
  const pick = async (lang) => {
    if (unsaved.on && !(await ask({ title: T('في إدخال ما انحفظ'), text: T('إذا غيّرت اللغة هلق، بينمسح اللي كتبته.'), ok: T('غيّر اللغة'), danger: true }))) return;
    setLang(lang);
  };
  return <select className="gk-ic gk-lang" aria-label="Sprache / Language / اللغة" value={LANG} onChange={(e) => pick(e.target.value)}>{LANGS.map(([k, short, name]) => <option key={k} value={k} aria-label={name}>{short}</option>)}</select>;
}

// The browser announces early that an app can be installed, so this listens as soon as the page loads.
let promptEvent = null;
const listeners = new Set();
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); promptEvent = e; listeners.forEach((f) => f()); });
window.addEventListener('appinstalled', () => { promptEvent = null; listeners.forEach((f) => f()); });
export const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export function InstallButton({ big }) {
  const [, redraw] = useState(0);
  const [help, setHelp] = useState(false);
  useEffect(() => {
    const f = () => redraw((n) => n + 1);
    listeners.add(f);
    return () => listeners.delete(f);
  }, []);
  if (isInstalled()) return null;
  const go = () => {
    if (!promptEvent) return setHelp(true);
    promptEvent.prompt();
    promptEvent = null;
    return redraw((n) => n + 1);
  };
  const apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  return (
    <>
      <Btn icon={Smartphone} tone={big ? 'main big' : ''} onClick={go}>{T('ثبّت التطبيق')}</Btn>
      {help ? (
        <Sheet title={T('تثبيت التطبيق')} onClose={() => setHelp(false)}>
          {apple ? (
            <ol className="gk-steps">
              <li>{T('افتح هالصفحة بمتصفح')} <b>Safari</b>.</li>
              <li>{T('اضغط زر المشاركة')} <Share2 size={18} /></li>
              <li>{T('اختر')} <b>{T('إضافة إلى الشاشة الرئيسية')}</b>{T('، وبعدها')} <b>{T('إضافة')}</b>.</li>
            </ol>
          ) : (
            <ol className="gk-steps">
              <li>{T('افتح قائمة المتصفح')} <b>⋮</b></li>
              <li>{T('اختر')} <b>{T('تثبيت التطبيق')}</b> {T('أو')} <b>{T('إضافة إلى الشاشة الرئيسية')}</b>.</li>
            </ol>
          )}
        </Sheet>
      ) : null}
    </>
  );
}
