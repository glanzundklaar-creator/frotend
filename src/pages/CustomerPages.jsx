import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { api } from '../services/api';
import { dmy, eur } from '../app/format';
import './customer.css';

async function post(path, body) {
  let res;
  try {
    res = await fetch(`${api.baseUrl}/public${path}`, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new Error('Keine Verbindung. Bitte prüfen Sie Ihr Internet und versuchen Sie es erneut.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Das hat leider nicht geklappt. Bitte versuchen Sie es erneut.'), { status: res.status, code: data.code });
  return data;
}

async function read(path, body) {
  for (let i = 0; ; i++) {
    try {
      return await post(path, body);
    } catch (e) {
      if (e.code !== 'starting' || i > 8) throw e;
      await new Promise((r) => setTimeout(r, 2500));
    }
  }
}

function Page({ children, wide, title }) {
  useEffect(() => {
    const before = document.title;
    document.title = `${title} – Glanz & Klar`;
    return () => { document.title = before; };
  }, [title]);
  return (
    <div className="kp" lang="de">
      <a className="kp-head" href="#/"><img src="/logo.png" alt="" /><div><b>GLANZ <i>&amp; KLAR</i></b><span>Gebäudereinigung Bautzen</span></div></a>
      <main className={`kp-card ${wide ? 'wide' : ''}`}>{children}</main>
      <footer className="kp-foot"><nav><a href="#/impressum">Impressum</a><a href="#/datenschutz">Datenschutz</a><a href="#/widerruf">Vertrag widerrufen</a></nav></footer>
    </div>
  );
}

const Done = ({ title, children }) => <><div className="kp-tick"><Check size={46} strokeWidth={3} /></div><h1>{title}</h1>{children}</>;

function Summary({ a }) {
  return (
    <>
      <dl>
        <dt>Angebot</dt><dd>{a.number}</dd>
        <dt>Für</dt><dd>{[a.customer.company, a.customer.name].filter(Boolean).join(', ')}</dd>
        {a.place ? <><dt>Leistungsort</dt><dd>{a.place}</dd></> : null}
        <dt>{a.monthly ? 'Beginn' : 'Termin'}</dt><dd>{a.datePassed ? 'wird neu vereinbart' : dmy(a.serviceDate)}</dd>
      </dl>
      <div className="kp-lines">
        {a.lines.map((l, i) => <div key={i}><span>{l.desc}</span><span>{eur(l.total)}</span></div>)}
        {a.discount > 0 ? <div><span>Rabatt</span><span>−{eur(a.discount)}</span></div> : null}
        {a.vatRate ? <div><span>enthaltene USt. {a.vatRate} %</span><span>{eur(a.vat)}</span></div> : null}
        {a.monthly ? <><div><span>Preis je Einsatz</span><span>{eur(a.gross)}</span></div><div className="month"><span>{a.monthly.perWeek}× pro Woche, {a.monthly.months ? `Mindestlaufzeit ${a.monthly.months} Monate` : 'unbefristet'}</span></div><div className="sum"><span>Pro Monat</span><span>{eur(a.monthly.gross)}</span></div></> : <div className="sum"><span>Gesamtbetrag</span><span>{eur(a.gross)}</span></div>}
      </div>
      {a.klein ? <p style={{ fontSize: '.88rem' }}>Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.</p> : null}
    </>
  );
}

export function OfferPage({ token, page }) {
  const [a, setA] = useState(null);
  const [problem, setProblem] = useState('');
  const [step, setStep] = useState(page === 'aendern' ? 'change' : page === 'widerruf' ? 'withdraw' : 'accept');
  const [early, setEarly] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    read('/angebot/view', { token }).then((v) => alive && setA(v), (e) => alive && setProblem(e.message));
    return () => { alive = false; };
  }, [token]);

  const run = async (path, body, next) => {
    setBusy(true);
    setError('');
    try {
      setA(await post(path, { token, ...body }));
      if (next) setStep(next);
      window.scrollTo(0, 0);
    } catch (e) {
      setError(e.message);
      if ([404, 410].includes(e.status)) setProblem(e.message);
    } finally {
      setBusy(false);
    }
  };
  const move = (s) => { setStep(s); setError(''); window.scrollTo(0, 0); };
  const err = error ? <p className="kp-err" role="alert">{error}</p> : null;

  if (problem) return <Page title="Ihr Angebot"><h1>Dieses Angebot ist nicht verfügbar</h1><p>{problem}</p></Page>;
  if (!a) return <Page title="Ihr Angebot"><p role="status">Ihr Angebot wird geladen …</p></Page>;

  const contact = a.company.phone ? <p>Fragen? Rufen Sie uns an: <a href={`tel:${a.company.phone.replace(/[^\d+]/g, '')}`}>{a.company.phone}</a></p> : null;

  if (a.status === 'withdrawn') return <Page title="Widerruf"><Done title="Ihr Widerruf ist eingegangen"><p>Eingang: <b>{a.withdrawal.stamp}</b><br />Vertrag zum Angebot {a.number}, {a.customer.name}</p><p>Sie erhalten eine Bestätigung per E-Mail.</p>{contact}</Done></Page>;

  if (a.status === 'accepted') {
    if (step === 'withdraw' && a.canWithdraw) {
      return (
        <Page title="Vertrag widerrufen">
          <h1>Vertrag widerrufen</h1>
          <p>Sie widerrufen den Vertrag zum Angebot <b>{a.number}</b>, angenommen am {a.acceptance.stamp}. Vertragspartner: {a.customer.name}.</p>
          {a.acceptance.withdrawUntil ? <p>Widerrufsfrist bis {dmy(a.acceptance.withdrawUntil)}.</p> : null}
          <label>Nachricht (freiwillig)<textarea value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} /></label>
          {err}
          <button type="button" className="go red" disabled={busy} onClick={() => run('/angebot/withdraw', { message: text })}>Widerruf bestätigen</button>
          <button type="button" className="alt" onClick={() => move('accept')}>Zurück</button>
        </Page>
      );
    }
    return (
      <Page title="Angebot angenommen">
        <Done title={`Vielen Dank, ${a.customer.name}!`}>
          <p>Sie haben das Angebot {a.number} am {a.acceptance.stamp} angenommen. Eine Bestätigung ist per E-Mail unterwegs. Wir melden uns, um den Termin abzustimmen.</p>
          {a.acceptance.earliestStart ? <p className="kp-info">Wir beginnen frühestens am {dmy(a.acceptance.earliestStart)}, nach Ablauf der Widerrufsfrist.</p> : null}
          {a.whatsapp ? <a className="wa" href={a.whatsapp} target="_blank" rel="noopener noreferrer">Per WhatsApp Bescheid geben</a> : null}
          <Summary a={a} />
          {a.withdrawal ? <p className="kp-info">Ihr Widerruf ist am {a.withdrawal.stamp} eingegangen. Wir melden uns bei Ihnen.</p> : null}
          {a.canWithdraw ? <button type="button" className="alt" onClick={() => move('withdraw')}>Vertrag widerrufen</button> : null}
        </Done>
      </Page>
    );
  }

  if (a.status === 'expired') return <Page title="Ihr Angebot"><h1>Dieses Angebot ist abgelaufen</h1><p>Das Angebot {a.number} war bis zum {dmy(a.validUntil)} gültig. Gerne erstellen wir Ihnen ein neues.</p>{contact}</Page>;
  if (step === 'sent') return <Page title="Änderungswunsch"><Done title="Ihre Nachricht ist angekommen"><p>Wir passen das Angebot an und senden Ihnen eine neue Version per E-Mail.</p>{contact}</Done></Page>;

  if (step === 'change') {
    return (
      <Page title="Änderung anfragen">
        <h1>Was sollen wir ändern?</h1>
        <p>Schreiben Sie uns kurz, was am Angebot {a.number} angepasst werden soll. Sie erhalten danach ein neues Angebot.</p>
        <label>Ihr Änderungswunsch<textarea placeholder="Zum Beispiel: bitte ohne Fensterreinigung" maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} /></label>
        {err}
        <button type="button" className="go blue" disabled={busy || text.trim().length < 3} onClick={() => run('/angebot/change', { message: text }, 'sent')}>Änderungswunsch senden</button>
        <button type="button" className="alt" onClick={() => move('accept')}>Zurück zum Angebot</button>
      </Page>
    );
  }

  return (
    <Page title="Angebot annehmen">
      <h1>Angebot annehmen?</h1>
      <p>Bitte prüfen Sie kurz die Angaben und bestätigen Sie. Alle Einzelheiten und die Widerrufsbelehrung finden Sie im PDF in Ihrer E-Mail.</p>
      {a.datePassed ? <p className="kp-info">Der ursprünglich gewünschte {a.monthly ? 'Beginn' : 'Termin'} am {dmy(a.serviceDate)} ist bereits vorbei. Wir stimmen einen neuen mit Ihnen ab.</p> : null}
      {a.earlyStart ? (
        <fieldset>
          <legend>{a.datePassed ? 'Dürfen wir schon innerhalb der 14-tägigen Widerrufsfrist beginnen?' : 'Ihr Termin liegt innerhalb der 14-tägigen Widerrufsfrist. Wann dürfen wir beginnen?'}</legend>
          <label className="kp-choice"><input type="radio" name="early" checked={early === true} onChange={() => setEarly(true)} /><span><b>{a.datePassed ? 'Ja, so bald wie möglich' : 'Zum gewünschten Termin'}</b>{a.earlyStart.text}</span></label>
          <label className="kp-choice"><input type="radio" name="early" checked={early === false} onChange={() => setEarly(false)} /><span><b>Erst nach Ablauf der Widerrufsfrist</b>Wir stimmen einen neuen Termin mit Ihnen ab.</span></label>
        </fieldset>
      ) : null}
      <Summary a={a} />
      {err}
      {a.earlyStart && early === null ? <p style={{ fontSize: '.95rem' }}>Bitte wählen Sie zuerst oben, wann wir beginnen dürfen.</p> : null}
      <button type="button" className="go" disabled={busy || (a.earlyStart && early === null)} onClick={() => run('/angebot/accept', a.earlyStart ? { earlyStart: early } : {})}>Zahlungspflichtig beauftragen</button>
      <button type="button" className="alt" onClick={() => move('change')}>Lieber eine Änderung anfragen</button>
      <p style={{ fontSize: '.88rem' }}>Gültig bis {dmy(a.validUntil)}</p>
    </Page>
  );
}

export function WithdrawPage() {
  const [f, setF] = useState({ name: '', number: '', email: '', message: '' });
  const [done, setDone] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      setDone(await post('/widerruf', f));
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  if (done) return <Page title="Widerruf"><Done title="Ihr Widerruf ist eingegangen"><p>Eingang: <b>{done.stamp}</b><br />{done.name}, Vertrag {done.number}</p><p className="kp-info">{done.text}</p><p>Sie erhalten eine Bestätigung per E-Mail an {f.email}. Bitte bewahren Sie sie auf.</p></Done></Page>;
  return (
    <Page title="Vertrag widerrufen">
      <h1>Vertrag widerrufen</h1>
      <p>Als Verbraucher können Sie einen Vertrag mit uns innerhalb von 14 Tagen ohne Angabe von Gründen widerrufen. Die Nummer finden Sie auf Ihrem Angebot, Vertrag oder in unserer E-Mail.</p>
      <form onSubmit={send} style={{ display: 'grid', gap: 16 }}>
        <label>Ihr Name<input required autoComplete="name" maxLength={120} value={f.name} onChange={set('name')} /></label>
        <label>Angebots- oder Vertragsnummer<input required maxLength={40} placeholder="AN-2026-0001" value={f.number} onChange={set('number')} /></label>
        <label>Ihre E-Mail-Adresse für die Bestätigung<input required type="email" autoComplete="email" maxLength={160} value={f.email} onChange={set('email')} /></label>
        <label>Nachricht (freiwillig)<textarea maxLength={1000} value={f.message} onChange={set('message')} /></label>
        {error ? <p className="kp-err" role="alert">{error}</p> : null}
        <button type="submit" className="go red" disabled={busy}>Widerruf bestätigen</button>
      </form>
    </Page>
  );
}

function useCompany() {
  const [c, setC] = useState(null);
  useEffect(() => {
    let alive = true;
    fetch(`${api.baseUrl}/public/company`).then((r) => (r.ok ? r.json() : null)).then((v) => alive && setC(v), () => {});
    return () => { alive = false; };
  }, []);
  return { name: 'Glanz & Klar', owner: '', register: '', street: 'Albert-Einstein-Straße 15', zip: '02625', city: 'Bautzen', phone: '+49 171 7070019', email: 'support@glanzundklarde.com', ...c };
}

const Address = ({ c }) => <p>{c.name}{c.owner ? <><br />{c.register ? 'Vertreten durch: ' : 'Inhaber: '}{c.owner}</> : null}<br />{c.street}<br />{c.zip} {c.city}<br />Deutschland</p>;

export function ImprintPage() {
  const c = useCompany();
  return (
    <Page title="Impressum" wide>
      <h1>Impressum</h1>
      <h2>Angaben gemäß § 5 DDG</h2>
      <Address c={c} />
      <h2>Kontakt</h2>
      <p>Telefon: <a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}>{c.phone}</a><br />E-Mail: <a href={`mailto:${c.email}`}>{c.email}</a></p>
      {c.register ? <><h2>Registereintrag</h2><p>{c.register}</p></> : null}
      <h2>Verbraucherstreitbeilegung</h2>
      <p>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
    </Page>
  );
}

export function PrivacyPage() {
  const c = useCompany();
  return (
    <Page title="Datenschutz" wide>
      <h1>Datenschutzerklärung</h1>
      <h2>1. Verantwortlich</h2>
      <Address c={c} />
      <p>E-Mail: <a href={`mailto:${c.email}`}>{c.email}</a>, Telefon: {c.phone}</p>
      <h2>2. Besuch dieser Website</h2>
      <p>Beim Aufruf verarbeiten unsere technischen Dienstleister Ihre IP-Adresse, Zeitpunkt, aufgerufene Seite und Angaben zu Ihrem Browser. Das ist nötig, um die Website auszuliefern und vor Angriffen zu schützen (Art. 6 Abs. 1 lit. f DSGVO). Die Website wird bei Vercel gehostet, der Server für Formulare und Angebote bei Render, die Datenbank bei MongoDB Atlas. Dabei können Daten in die USA übermittelt werden.</p>
      <p>Wir setzen keine Werbe- oder Analyse-Cookies ein. Schriftarten werden von unserem eigenen Server geladen.</p>
      <h2>3. Anfragen, Angebote und Verträge</h2>
      <p>Wenn Sie uns eine Anfrage senden oder wir ein Angebot für Sie erstellen, verarbeiten wir Name, Anschrift, Telefonnummer, E-Mail-Adresse und Angaben zum Objekt, um das Angebot, den Vertrag und die Rechnung zu erstellen (Art. 6 Abs. 1 lit. b DSGVO). Nehmen Sie ein Angebot online an, wünschen eine Änderung oder widerrufen, speichern wir Inhalt und Zeitpunkt als Nachweis.</p>
      <p>Rechnungen und Geschäftsunterlagen bewahren wir so lange auf, wie es das Steuer- und Handelsrecht verlangt (Art. 6 Abs. 1 lit. c DSGVO). Andere Anfragen löschen wir, sobald sie erledigt sind.</p>
      <h2>4. E-Mail-Versand</h2>
      <p>Angebote, Bestätigungen und Antworten auf Bewerbungen versenden wir über Brevo (Sendinblue). Brevo erhält dafür Ihre E-Mail-Adresse, Ihren Namen und den Inhalt der Nachricht.</p>
      <h2>5. Bewerbungen und Bewertungen</h2>
      <p>Bewerbungsdaten nutzen wir nur für das Bewerbungsverfahren (§ 26 BDSG). Unsere Antwort senden wir an die E-Mail-Adresse, die Sie im Formular angeben. Bewertungen veröffentlichen wir nach einer Prüfung mit dem Namen, den Sie angeben. Sie können jederzeit die Löschung verlangen.</p>
      <h2>6. WhatsApp und Google Maps</h2>
      <p>Wenn Sie auf eine WhatsApp-Schaltfläche tippen, öffnet sich WhatsApp (Meta), und es gelten dessen Bestimmungen. Eine Karte von Google Maps wird erst geladen, wenn Sie das ausdrücklich anklicken. Erst dann erhält Google Ihre IP-Adresse (Art. 6 Abs. 1 lit. a DSGVO).</p>
      <h2>7. Ihre Rechte</h2>
      <p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Eine Einwilligung können Sie jederzeit für die Zukunft widerrufen. Sie können sich außerdem bei der Sächsischen Datenschutz- und Transparenzbeauftragten beschweren.</p>
    </Page>
  );
}
