import { ArrowRight, ClipboardList, DollarSign, ListTodo, Table2, type LucideIcon } from "lucide-react";
import { Link } from "wouter";
import { AdminLayout } from "../../components/admin-layout";
import { Card, ErrorBox, Loading, money, StatusBadge } from "../../components/kit";
import { useOverview, useSales } from "../../queries/admin-reports";
import { useAdminOrders } from "../../queries/admin-orders";
import { useCurrentRestaurant } from "../../queries/restaurants";
import { restaurantDisplayName } from "../../lib/restaurant-name";
import { dateTime } from "../../lib/format";

function Overview() {
  const q = useOverview();
  const sales = useSales(7);
  const orders = useAdminOrders({});
  const { data: restaurant } = useCurrentRestaurant();
  const d = q.data;
  const recentOrders = orders.data?.orders.slice(0, 5) ?? [];
  const chartDays = sales.data?.days ?? [];
  const maxSales = Math.max(1, ...chartDays.map((day) => day.grossCents));
  const chartPoints = chartDays.map((day, index) => {
    const x = chartDays.length < 2 ? 350 : 20 + (index * 660) / (chartDays.length - 1);
    const y = 150 - (day.grossCents / maxSales) * 112;
    return `${x},${y}`;
  });
  const areaPath = chartPoints.length
    ? `M ${chartPoints[0].split(",")[0]},160 L ${chartPoints.join(" L ")} L ${chartPoints[chartPoints.length - 1].split(",")[0]},160 Z`
    : "";
  return (
    <AdminLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs text-[var(--hk-muted)]">Workspace <span className="mx-1.5 text-stone-400">/</span> Overview</p>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Overview</h1>
          <p className="mt-1 text-sm text-[var(--hk-muted)]">
            Here&apos;s what&apos;s happening at {restaurantDisplayName(restaurant?.name) ?? "your restaurant"}.
          </p>
        </div>
        <Link href="/admin/reports" className="hk-secondary inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold">Sales reports <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
      {q.isLoading && <Loading />}
      {q.isError && <div className="mt-4"><ErrorBox message="Could not load today's numbers." onRetry={() => q.refetch()} /></div>}
      {d && (
        <section aria-label="Today's performance" className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat icon={DollarSign} label="Gross item sales" value={money(d.grossSalesTodayCents, d.currency)} />
          <Stat icon={ClipboardList} label="Orders today" value={String(d.ordersToday)} sub={`${d.dineInToday} dine-in · ${d.takeawayToday} takeaway`} />
          <Stat icon={Table2} label="Tables occupied" value={`${d.occupiedTables} / ${d.totalTables}`} />
          <Stat icon={ListTodo} label="Open orders" value={String(d.openOrders)} sub="pending or preparing" />
        </section>
      )}
      <div className="mt-6 grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <Card className="min-w-0 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">Sales overview</h2>
              <p className="mt-1 text-xs text-[var(--hk-muted)]">Gross item sales · last 7 days</p>
            </div>
            {sales.data && <p className="font-display text-lg font-bold tabular-nums">{money(sales.data.totalGrossCents, sales.data.currency)}</p>}
          </div>
          {sales.isError && <div className="mt-4"><ErrorBox message="Could not load sales overview." onRetry={() => sales.refetch()} /></div>}
          {sales.data && chartDays.length > 0 && (
            <div className="mt-5" role="img" aria-label={`Sales for the last seven days. Total ${money(sales.data.totalGrossCents, sales.data.currency)}.`}>
              <svg viewBox="0 0 700 175" className="h-40 w-full overflow-visible" aria-hidden="true" preserveAspectRatio="none">
                {[38, 78, 118, 160].map((y) => <line key={y} x1="20" x2="680" y1={y} y2={y} stroke="#eee9e2" strokeDasharray="4 7" />)}
                <defs><linearGradient id="sales-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#e86a33" stopOpacity=".2" /><stop offset="100%" stopColor="#e86a33" stopOpacity="0" /></linearGradient></defs>
                <path d={areaPath} fill="url(#sales-area)" />
                {chartPoints.length > 1 && <polyline points={chartPoints.join(" ")} fill="none" stroke="#e86a33" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
                {chartPoints.map((point, index) => {
                  const [cx, cy] = point.split(",");
                  return <circle key={chartDays[index].date} cx={cx} cy={cy} r="3.5" fill="#e86a33"><title>{`${chartDays[index].date}: ${money(chartDays[index].grossCents, sales.data.currency)}`}</title></circle>;
                })}
              </svg>
              <div className="mt-1 grid grid-cols-7 text-center text-[10px] text-[var(--hk-muted)]">
                {chartDays.map((day) => <span key={day.date}>{new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(new Date(`${day.date}T00:00:00`))}</span>)}
              </div>
            </div>
          )}
          {sales.isLoading && <Loading label="Loading sales overview…" />}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--hk-line)] pt-4">
            <Link href="/admin/tables" className="hk-action inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold">Tables & bills <ArrowRight size={15} aria-hidden="true" /></Link>
            <Link href="/admin/orders" className="hk-secondary inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-semibold">View orders</Link>
          </div>
        </Card>
        <Card className="min-w-0 overflow-hidden p-0">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--hk-line)] px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-display text-lg font-bold">Recent orders</h2>
              <p className="mt-1 text-xs text-[var(--hk-muted)]">The latest activity from your restaurant</p>
            </div>
            <Link href="/admin/orders" className="shrink-0 text-xs font-semibold text-[var(--hk-blue)] hover:underline">View all</Link>
          </div>
          {orders.isError && <div className="p-4"><ErrorBox message="Could not load recent orders." onRetry={() => orders.refetch()} /></div>}
          {orders.isLoading && <Loading label="Loading recent orders…" />}
          {orders.data && recentOrders.length === 0 && <p className="px-5 py-8 text-center text-sm text-[var(--hk-muted)]">No orders yet. New orders will appear here.</p>}
          {recentOrders.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead className="bg-[var(--hk-tint)] text-[10px] font-semibold uppercase tracking-wide text-[var(--hk-muted)]">
                  <tr><th className="px-4 py-2.5">Order</th><th className="px-3 py-2.5">Table</th><th className="px-3 py-2.5">Status</th><th className="px-4 py-2.5 text-right">Total</th></tr>
                </thead>
                <tbody className="divide-y divide-[var(--hk-line)]">
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-4 py-3"><span className="block font-semibold tabular-nums">#{order.id}</span><span className="mt-0.5 block text-[10px] text-[var(--hk-muted)]">{dateTime(order.createdAt)}</span></td>
                      <td className="px-3 py-3 text-xs">{order.orderType === "dine_in" ? `Table ${order.tableNumber ?? "—"}` : "Takeaway"}</td>
                      <td className="px-3 py-3"><StatusBadge tone={order.status === "completed" ? "good" : order.status === "cancelled" ? "bad" : "warn"}>{order.status}</StatusBadge></td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">{money(order.subtotalCents, orders.data?.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  );
}

function Stat({ label, value, sub, icon: Icon }: { label: string; value: string; sub?: string; icon: LucideIcon }) {
  return (
    <Card className="min-w-0 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-[var(--hk-muted)]">{label}</p>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#fcece4] text-[var(--hk-blue)]"><Icon size={17} aria-hidden="true" /></span>
      </div>
      <p className="font-display mt-3 text-2xl font-bold tabular-nums [overflow-wrap:anywhere] sm:text-3xl">{value}</p>
      {sub && <p className="mt-1 text-xs text-[var(--hk-muted)]">{sub}</p>}
    </Card>
  );
}

export default Overview;
