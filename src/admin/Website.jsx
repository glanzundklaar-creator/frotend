import { useMemo, useState } from 'react';
import { Send } from 'lucide-react';
import { Btn, Field, Loading, Problem, Sheet, Text, attempt, ask, useLoad } from '../app/ui';
import AdminOrders from '../components/admin/AdminOrders';
import AdminReviews from '../components/admin/AdminReviews';
import AdminJobs from '../components/admin/AdminJobs';
import AdminOffers from '../components/admin/AdminOffers';
import AdminWorkers from '../components/admin/AdminWorkers';
import { T } from '../app/lang';

// The panels for the website keep their design. Only the way they load and save is shared here:
// nothing is shown as saved before the server has confirmed it.
const withIds = (list) => list.map((x) => ({ ...x, id: x._id || x.id }));

function usePanel(client, path, query = '') {
  const { data, error, reload } = useLoad(() => client.get(path + query), [client, path, query]);
  const rows = useMemo(() => (data ? withIds(data) : null), [data]);
  const run = async (fn, text) => {
    const v = await attempt(fn, text);
    await reload();
    return v;
  };
  return {
    rows,
    shell: rows ? null : error ? <Problem error={error} onRetry={reload} /> : <Loading />,
    patch: (id, part) => run(() => client.call('PATCH', `${path}/${id}`, part), T('انحفظ')),
    run,
    add: (body) => run(() => client.post(path, body), T('انحفظ')),
    remove: async (id) => (await ask({ title: T('أكيد نحذفه؟'), text: T('ما بيرجع بعد الحذف.'), ok: T('احذف'), danger: true })) && run(() => client.del(`${path}/${id}`), T('انحذف'))
  };
}

export function Requests({ client }) {
  const orders = usePanel(client, '/orders');
  const crews = usePanel(client, '/workers');
  return orders.shell || <AdminOrders orders={orders.rows} crews={crews.rows || []} onUpdateOrderStatus={(id, status) => orders.patch(id, { status })} onAddOrder={({ id: _id, ...o }) => orders.add(o)} onDeleteOrder={orders.remove} />;
}

export function Reviews({ client }) {
  const p = usePanel(client, '/reviews', '?all=true');
  return p.shell || <AdminReviews reviews={p.rows} onUpdateReviewStatus={(id, status) => p.patch(id, { status })} onAddReply={(id, managementReply) => p.patch(id, { managementReply })} onDeleteReview={p.remove} />;
}

// Ready-made sentences in German, because the applicant reads them. They can be changed before sending.
const REASONS = {
  hired: ['Wir schreiben Ihnen in den nächsten Tagen, um den ersten Arbeitstag abzustimmen.', 'Wir möchten Sie gern kurz persönlich kennenlernen. Bitte antworten Sie mit einem passenden Termin.'],
  rejected: ['Wir haben uns für eine andere Bewerbung entschieden.', 'Die Stelle ist inzwischen besetzt.', 'Zurzeit haben wir keine freie Stelle.', 'Ihre Verfügbarkeit passt leider nicht zu unseren Einsatzzeiten.']
};

function ReplySheet({ job, decision, onClose, onSend }) {
  const [reason, setReason] = useState(REASONS[decision][0]);
  const [busy, setBusy] = useState(false);
  const yes = decision === 'hired';
  const send = async () => {
    setBusy(true);
    if (await onSend(reason)) onClose();
    else setBusy(false);
  };
  return (
    <Sheet title={yes ? T('قبول {0}', job.name) : T('رفض {0}', job.name)} onClose={onClose} foot={<Btn tone={yes ? 'main' : 'danger'} icon={Send} busy={busy} disabled={reason.trim().length < 3} onClick={send}>{yes ? T('ابعت القبول') : T('ابعت الرفض')}</Btn>}>
      <p className="gk-p">{T('الرد بينبعت على')} <b dir="ltr">{job.email}</b></p>
      <div className="gk-chips">{REASONS[decision].map((r) => <button key={r} type="button" className="gk-chip" dir="ltr" style={{ whiteSpace: 'normal', height: 'auto', textAlign: 'left' }} aria-pressed={reason === r} onClick={() => setReason(r)}>{r}</button>)}</div>
      <Field label={yes ? T('الرسالة للمتقدم') : T('السبب')} hint={T('اكتبها بالألماني، لأنها بتوصل للمتقدم متل ما هي.')}><Text area dir="ltr" rows={4} maxLength={1500} value={reason} onChange={setReason} /></Field>
      {yes ? null : <p className="gk-p">{T('خلّي السبب عن الشغل بس. لا تذكر العمر أو الأصل أو الدين أو الجنس أو الصحة، لأن القانون بيمنع الرفض بسببها.')}</p>}
    </Sheet>
  );
}

export function Jobs({ client }) {
  const p = usePanel(client, '/jobs');
  const [reply, setReply] = useState(null);
  if (p.shell) return p.shell;
  return (
    <>
      <AdminJobs jobs={p.rows} onUpdateJobStatus={(id, status) => p.patch(id, { status })} onReply={(job, decision) => setReply({ job, decision })} onDeleteJob={p.remove} />
      {reply ? <ReplySheet {...reply} onClose={() => setReply(null)} onSend={(reason) => p.run(() => client.post(`/jobs/${reply.job.id}/reply`, { decision: reply.decision, reason }), T('انحفظ الرد، والإيميل عم ينبعت'))} /> : null}
    </>
  );
}

export function Workers({ client }) {
  const p = usePanel(client, '/workers');
  return p.shell || <AdminWorkers crews={p.rows} onUpdateCrewStatus={(id, status) => p.patch(id, { status })} onAddCrew={({ id: _id, ...w }) => p.add(w)} onDeleteCrew={p.remove} />;
}

export const Discounts = () => <AdminOffers />;
