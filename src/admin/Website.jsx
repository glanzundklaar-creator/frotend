import { useMemo } from 'react';
import { Loading, Problem, attempt, ask, useLoad } from '../app/ui';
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

export function Jobs({ client }) {
  const p = usePanel(client, '/jobs');
  return p.shell || <AdminJobs jobs={p.rows} onUpdateJobStatus={(id, status) => p.patch(id, { status })} onDeleteJob={p.remove} />;
}

export function Workers({ client }) {
  const p = usePanel(client, '/workers');
  return p.shell || <AdminWorkers crews={p.rows} onUpdateCrewStatus={(id, status) => p.patch(id, { status })} onAddCrew={({ id: _id, ...w }) => p.add(w)} onDeleteCrew={p.remove} />;
}

export const Discounts = () => <AdminOffers />;
