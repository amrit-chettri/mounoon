import { useEffect, useState } from "react";
import { AdminLayout } from "../../components/admin-layout";
import { Btn, Card, Empty, ErrorBox, Loading, money, Select, StatusBadge } from "../../components/kit";
import { pageItems, Pagination } from "../../components/pagination";
import { useAdminOrders, useOrderSummary } from "../../queries/admin-orders";
import { useUpdateOrderStatus } from "../../queries/admin-tables";
import { dateTime, errorMessage } from "../../lib/format";

type Status = "pending" | "preparing" | "served" | "completed" | "cancelled";
const NEXT: Record<Status, Status[]> = {
  pending: ["preparing", "cancelled"],
  preparing: ["served", "cancelled"],
  served: ["completed"],
  completed: [],
  cancelled: [],
};

const ACTION_LABEL: Record<Status, string> = {
  pending: "Pending",
  preparing: "Start preparing",
  served: "Mark served",
  completed: "Complete",
  cancelled: "Cancel",
};

function Orders() {
  const [status, setStatus] = useState<Status | "">("");
  const [orderType, setOrderType] = useState<"dine_in" | "takeaway" | "">("");
  const [page, setPage] = useState(1);
  const [period, setPeriod] = useState<number | "">(1);
  const filter = {
    status: status || undefined,
    orderType: orderType || undefined,
  };
  const q = useAdminOrders(filter);
  const orders = q.data?.orders ?? [];
  const pagedOrders = pageItems(orders, page);
  const totals = useOrderSummary({ ...filter, sinceDays: period || undefined });
  const update = useUpdateOrderStatus();

  useEffect(() => setPage(1), [status, orderType]);
  useEffect(() => setPage((current) => Math.min(current, pagedOrders.pageCount)), [pagedOrders.pageCount]);

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Orders</h1>
          <p className="text-sm text-[var(--hk-muted)]">Live updates · one-second fallback refresh.</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:gap-3">
          <Select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as Status | "")} className="w-full sm:w-40">
            <option value="">All statuses</option>
            {(Object.keys(NEXT) as Status[]).map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Select aria-label="Filter by type" value={orderType} onChange={(e) => setOrderType(e.target.value as "dine_in" | "takeaway" | "")} className="w-full sm:w-40">
            <option value="">All types</option>
            <option value="dine_in">Dine in</option>
            <option value="takeaway">Takeaway</option>
          </Select>
        </div>
      </div>

      <section className="mt-6" aria-labelledby="totals-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="totals-heading" className="font-display text-xl font-bold">Cash totals</h2>
          <Select aria-label="Totals period" value={period} onChange={(e) => setPeriod(e.target.value ? Number(e.target.value) : "")} className="w-full sm:w-44">
            <option value={1}>Today</option>
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value="">All time</option>
          </Select>
        </div>
        {totals.isError && <div className="mt-3"><ErrorBox message="Could not load totals." onRetry={() => totals.refetch()} /></div>}
        {totals.data && (
          <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_1.6fr]">
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              <Card>
                <p className="text-sm text-[var(--hk-muted)]">Grand total</p>
                <p className="font-display mt-1 text-3xl font-bold tabular-nums">{money(totals.data.grandTotalCents, totals.data.currency)}</p>
                <p className="mt-1 text-xs text-[var(--hk-muted)]">Item sales before discounts and tax. Cancelled excluded.</p>
              </Card>
              <Card>
                <p className="text-sm text-[var(--hk-muted)]">Orders</p>
                <p className="font-display mt-1 text-3xl font-bold tabular-nums">{totals.data.orderCount}</p>
              </Card>
              <Card>
                <p className="text-sm text-[var(--hk-muted)]">Items sold</p>
                <p className="font-display mt-1 text-3xl font-bold tabular-nums">{totals.data.itemCount}</p>
              </Card>
            </div>
            <Card className="overflow-x-auto p-0">
              {totals.data.items.length === 0 ? (
                <p className="p-5 text-sm text-[var(--hk-muted)]">No item sales in this period.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-[var(--hk-tint)] text-left text-xs uppercase tracking-wide text-[var(--hk-muted)]">
                    <tr>
                      <th className="px-4 py-3">Item</th>
                      <th className="px-4 py-3 text-right">Qty</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--hk-line)]">
                    {totals.data.items.map((i) => (
                      <tr key={i.name}>
                        <td className="px-4 py-2.5">{i.name}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{i.quantity}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{money(i.totalCents, totals.data.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          </div>
        )}
      </section>

      {update.isError && <div className="mt-4"><ErrorBox message={errorMessage(update.error)} /></div>}
      {q.isLoading && <Loading />}
      {q.isError && <div className="mt-4"><ErrorBox message="Could not load orders." onRetry={() => q.refetch()} /></div>}
      {q.data && orders.length === 0 && <div className="mt-6"><Empty title="No orders match" /></div>}
      <h2 className="font-display mt-10 text-xl font-bold">All orders</h2>

      {q.data && orders.length > 0 && (
        <>
          <div className="admin-card-well mt-4">
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {pagedOrders.items.map((o) => {
              const s = o.status as Status;
              return (
                <article key={o.id} className="hk-raised flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white">
                  <div className="flex items-start justify-between gap-3 border-b border-[var(--hk-line)] px-4 py-4 sm:px-5">
                    <div className="min-w-0">
                      <p className="font-display text-lg font-bold tabular-nums">Order #{o.id}</p>
                      <p className="mt-1 break-words text-xs text-[var(--hk-muted)]">{dateTime(o.createdAt)}</p>
                    </div>
                    <StatusBadge tone={s === "cancelled" ? "bad" : s === "completed" ? "good" : "warn"}>{s}</StatusBadge>
                  </div>
                  <div className="flex flex-1 flex-col px-4 py-4 sm:px-5">
                    <dl className="grid grid-cols-2 gap-3">
                      <div className="min-w-0 rounded-xl border border-[var(--hk-line)] bg-[var(--hk-tint)] p-3">
                        <dt className="text-[10px] font-semibold uppercase tracking-wide text-[var(--hk-muted)]">Order type</dt>
                        <dd className="mt-1 truncate text-sm font-semibold">{o.orderType === "dine_in" ? `Table ${o.tableNumber ?? "?"}` : "Takeaway"}</dd>
                      </div>
                      <div className="min-w-0 rounded-xl border border-[var(--hk-line)] bg-[var(--hk-tint)] p-3">
                        <dt className="text-[10px] font-semibold uppercase tracking-wide text-[var(--hk-muted)]">Customer</dt>
                        <dd className="mt-1 truncate text-sm font-semibold" title={o.customerName}>{o.customerName}</dd>
                      </div>
                    </dl>
                    <div className="mt-4 flex-1">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--hk-muted)]">Order items</p>
                        <span className="text-[10px] tabular-nums text-[var(--hk-muted)]">{o.items.reduce((count, item) => count + item.quantity, 0)} total</span>
                      </div>
                      <ul className="divide-y divide-[var(--hk-line)] text-sm">
                        {o.items.map((i) => (
                          <li key={i.id} className="flex min-w-0 items-start justify-between gap-3 py-2 first:pt-0 last:pb-0">
                            <span className="min-w-0 break-words"><span className="mr-2 inline-flex min-w-6 justify-center rounded-md bg-[var(--hk-tint)] px-1.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--hk-muted)]">{i.quantity}×</span>{i.itemNameSnapshot}</span>
                            <span className="shrink-0 text-xs tabular-nums text-[var(--hk-muted)]">{money(i.lineTotalCents, q.data.currency)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-4 flex items-end justify-between gap-3 border-t border-[var(--hk-line)] pt-3">
                      <span className="text-xs text-[var(--hk-muted)]">Subtotal</span>
                      <span className="font-display text-xl font-bold tabular-nums">{money(o.subtotalCents, q.data.currency)}</span>
                    </div>
                    {NEXT[s].length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--hk-line)] pt-3">
                        {NEXT[s].map((n) => (
                          <Btn key={n} size="sm" variant={n === "cancelled" ? "danger" : "secondary"} disabled={update.isPending} onClick={() => update.mutate({ orderId: o.id, status: n })} className="min-h-9 flex-1 whitespace-normal">
                            {ACTION_LABEL[n]}
                          </Btn>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          </div>
        </>
      )}
      {q.data && orders.length > 0 && <Pagination page={pagedOrders.currentPage} totalItems={orders.length} onPageChange={setPage} />}
    </AdminLayout>
  );
}

export default Orders;
