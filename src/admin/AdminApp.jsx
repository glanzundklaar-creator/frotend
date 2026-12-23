import { useCallback, useEffect, useMemo, useState } from 'react';
import { BadgePercent, Calculator, FileSignature, FileText, Globe, House, LogOut, Menu, Package, Receipt, Settings, Star, UserPlus, Users } from 'lucide-react';
import { makeClient } from '../app/client';
import { invoiceState } from '../app/format';
import { Brand, Btn, Host, InstallButton, LangButton, Loading, Problem, Sheet, Splash, ThemeButton, useLoad, useTheme } from '../app/ui';
import Home from './Home';
import Offers from './Offers';
import { Contracts, Invoices } from './Documents';
import Accounting from './Accounting';
import Materials from './Materials';
import SettingsPage from './SettingsPage';
import { Discounts, Jobs, Requests, Reviews, Workers } from './Website';
import { DIR, T } from '../app/lang';

const TOKEN = 'gk_admin_token';
const KNOWN = 'gk_known'; // this browser has signed in before; it gives no access by itself
const PAGES = {
  start: [T('الرئيسية'), House, Home],
  angebote: [T('العروض'), FileText, Offers],
  rechnungen: [T('الفواتير'), Receipt, Invoices],
  vertraege: [T('العقود'), FileSignature, Contracts],
  konten: [T('الحسابات'), Calculator, Accounting],
  material: [T('المواد'), Package, Materials],
  anfragen: [T('طلبات الموقع'), Globe, Requests],
  bewertungen: [T('التقييمات'), Star, Reviews],
  jobs: [T('التوظيف'), UserPlus, Jobs],
  rabatte: [T('خصومات الموقع'), BadgePercent, Discounts],
  team: [T('العمال'), Users, Workers],
  einstellungen: [T('الإعدادات'), Settings, SettingsPage]
};
const MAIN = ['start', 'angebote', 'rechnungen', 'vertraege', 'konten', 'material'];
const SITE = ['anfragen', 'bewertungen', 'jobs', 'rabatte', 'team'];
const TABS = ['start', 'angebote', 'rechnungen', 'konten'];

function Login({ client, onToken }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await client.post('/auth/login', { pin, known: localStorage.getItem(KNOWN) || undefined });
      if (r.known) localStorage.setItem(KNOWN, r.known);
      onToken(r.token);
    } catch (err) {
      setError(err.status === 401 ? T('الرمز غلط.') : err.message);
      setPin('');
      setBusy(false);
    }
  };
  return (
    <div className="gk-solo">
      <img src="/logo.png" alt="Glanz & Klar" />
      <h1>{T('لوحة الإدارة')}</h1>
      <form onSubmit={go}>
        <input className="gk-in code" style={{ textTransform: 'none' }} type="password" autoComplete="current-password" aria-label={T('رمز الدخول')} placeholder={T('رمز الدخول')} dir="ltr" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus />
        {error ? <p role="alert" style={{ color: 'var(--red)', fontWeight: 700 }}>{error}</p> : null}
        <Btn tone="main big" type="submit" busy={busy} disabled={!pin}>{T('دخول')}</Btn>
      </form>
      <a href="/" className="gk-mut">{T('رجوع للموقع')}</a>
    </div>
  );
}

const readHash = () => {
  const [page, id] = window.location.hash.replace(/^#\/?/, '').split('/');
  return { page: PAGES[page] ? page : 'start', id: id || '' };
};

function Inside({ client, onLogout }) {
  const [route, setRoute] = useState(readHash);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const f = () => { setRoute(readHash()); setMore(false); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  const go = useCallback((page, id = '') => { window.location.hash = `#/${page}${id ? `/${id}` : ''}`; }, []);

  // Offers and documents are shared by several pages, so they are loaded once here.
  const { data, error, reload } = useLoad(async () => {
    const [offers, documents, settings, materials] = await Promise.all([client.get('/angebote?archived=true'), client.get('/documents'), client.get('/settings'), client.get('/materials')]);
    return { offers, documents, settings, materials: materials.items, moves: materials.moves };
  }, [client]);
  useEffect(() => {
    const f = () => document.visibilityState === 'visible' && reload();
    const t = setInterval(f, 60000);
    document.addEventListener('visibilitychange', f);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', f); };
  }, [reload]);

  const counts = useMemo(() => {
    if (!data) return {};
    const live = data.offers.filter((a) => !a.archivedAt);
    const used = new Set(data.documents.filter((d) => !d.cancelledAt && d.type !== 'storno').map((d) => d.angebot));
    return {
      angebote: live.filter((a) => a.status === 'change_requested' || (a.status === 'accepted' && !used.has(a._id))).length,
      rechnungen: data.documents.filter((d) => d.type === 'invoice' && invoiceState(d) === 'overdue').length
    };
  }, [data]);

  const [, , Page] = PAGES[route.page];
  const link = (id) => {
    const [label, Icon] = PAGES[id];
    return <button key={id} type="button" aria-current={route.page === id ? 'page' : undefined} onClick={() => go(id)}><Icon size={20} /><span>{label}</span>{counts[id] ? <em>{counts[id]}</em> : null}</button>;
  };
  return (
    <>
      <div className="gk-admin">
        <nav className="gk-nav" aria-label={T('الأقسام')}>
          {MAIN.map(link)}
          <small>{T('الموقع')}</small>
          {SITE.map(link)}
          <small>{T('الشركة')}</small>
          {link('einstellungen')}
        </nav>
        <main className="gk-wrap" style={{ width: '100%', alignContent: 'start' }}>
          {error && data ? <div className="gk-note bad"><p>{error} {T('المعلومات اللي قدامك ممكن تكون قديمة.')}</p></div> : null}
          {data ? <Page client={client} data={data} reload={reload} go={go} id={route.id} /> : error ? <Problem error={error} onRetry={reload} /> : <Loading />}
        </main>
      </div>
      <nav className="gk-tabs" aria-label={T('الأقسام')}>
        {TABS.map(link)}
        <button type="button" aria-current={TABS.includes(route.page) ? undefined : 'page'} onClick={() => setMore(true)}><Menu size={20} /><span>{T('المزيد')}</span></button>
      </nav>
      {more ? (
        <Sheet title={T('كل الأقسام')} onClose={() => setMore(false)} foot={<Btn icon={LogOut} onClick={onLogout}>{T('خروج')}</Btn>}>
          <div className="gk-opts">
            {Object.keys(PAGES).filter((p) => !TABS.includes(p)).map((p) => {
              const [label, Icon] = PAGES[p];
              return <button key={p} type="button" className="gk-opt" onClick={() => { setMore(false); go(p); }}><b><Icon size={18} style={{ display: 'inline', verticalAlign: '-3px' }} /> {label}</b></button>;
            })}
          </div>
        </Sheet>
      ) : null}
    </>
  );
}

export default function AdminApp() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN) || '');
  const [dark, flip] = useTheme();
  const logout = useCallback(() => { sessionStorage.removeItem(TOKEN); setToken(''); }, []);
  const client = useMemo(() => makeClient(() => sessionStorage.getItem(TOKEN) || '', logout), [logout]);
  useEffect(() => {
    // Earlier versions kept customer data and a login flag in the browser. Remove them.
    ['gk_admin_orders', 'gk_admin_crews', 'gk_admin_reviews', 'gk_admin_jobs', 'gk_admin_finance'].forEach((k) => localStorage.removeItem(k));
    sessionStorage.removeItem('gk_admin_auth');
  }, []);
  return (
    <div className="gk-app" dir={DIR}>
      <header className="gk-top">
        <Brand sub={T('لوحة الإدارة')} />
        <div className="gk-row" style={{ flexWrap: 'nowrap' }}>
          <span className="gk-hide-s"><InstallButton /></span>
          <LangButton /><ThemeButton dark={dark} onClick={flip} />
          {token ? <button type="button" className="gk-ic gk-hide-s" aria-label={T('خروج')} onClick={logout}><LogOut size={20} /></button> : null}
        </div>
      </header>
      {token ? <Inside client={client} onLogout={logout} /> : <Login client={client} onToken={(t) => { sessionStorage.setItem(TOKEN, t); setToken(t); }} />}
      <Host />
      <Splash />
    </div>
  );
}
