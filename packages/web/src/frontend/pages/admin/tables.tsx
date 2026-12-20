import { useMemo, useState, type FormEvent } from "react";
import { Link } from "wouter";
import { ArrowRight, Clock3, ReceiptText } from "lucide-react";
import { AdminLayout } from "../../components/admin-layout";
import { Btn, Empty, ErrorBox, Field, Input, Loading, Modal, money, Select, TableStatusPill, type TableStatusKey } from "../../components/kit";
import { pageItems, Pagination } from "../../components/pagination";
import { useAdminTables, useArchivedTables, useCreateTable, useRemoveTable } from "../../queries/admin-tables";
import { timeOnly, errorMessage } from "../../lib/format";

type Filter = "all" | TableStatusKey;

function Tables() {
  const q = useAdminTables();
  const add = useCreateTable();
  const remove = useRemoveTable();
  const [tableNumber, setTableNumber] = useState("");
  const [removing, setRemoving] = useState<{ id: number; tableNumber: number } | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const archived = useArchivedTables(showArchived);
  const [archivedPage, setArchivedPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);

  const tables = useMemo(() => {
    const term = search.trim();
    return (q.data ?? []).filter((t) => {
      const status = t.activeSession ? "occupied" : t.status;
      if (filter !== "all" && status !== filter) return false;
      if (term && !String(t.tableNumber).includes(term)) return false;
      return true;
    });
  }, [q.data, search, filter]);

  const counts = useMemo(() => {
    const c = { available: 0, occupied: 0, reserved: 0 };
    for (const t of q.data ?? []) c[t.activeSession ? "occupied" : (t.status as TableStatusKey)]++;
    return c;
  }, [q.data]);
  const pagedTables = pageItems(tables, page);
  const pagedArchived = pageItems(archived.data ?? [], archivedPage);

  function addTable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    add.mutate({ tableNumber: Number(tableNumber) }, {
      onSuccess: (table) => {
        setTableNumber("");
        setSearch("");
        setFilter("all");
        setPage(1);
        setNotice(`Table ${table.tableNumber} added.`);
      },
    });
  }

  function confirmRemove() {
    if (!removing) return;
    setNotice("");
    remove.mutate({ id: removing.id }, {
      onSuccess: () => {
        setNotice(`Table ${removing.tableNumber} removed.`);
        setRemoving(null);
      },
    });
  }

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Tables & Bills</h1>
          <p className="text-sm text-[var(--hk-muted)]">
            {q.isFetching && !q.isLoading ? "Updating…" : "Live updates · one-second fallback refresh."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            aria-label="Search table number"
            placeholder="Search table no."
            inputMode="numeric"
            value={search}
            onChange={(e) => { setSearch(e.target.value.replace(/\D/g, "")); setPage(1); }}
            className="w-40"
          />
          <Select aria-label="Filter by status" value={filter} onChange={(e) => { setFilter(e.target.value as Filter); setPage(1); }} className="w-44">
            <option value="all">All ({q.data?.length ?? 0})</option>
            <option value="available">Available ({counts.available})</option>
            <option value="occupied">Occupied ({counts.occupied})</option>
            <option value="reserved">Reserved ({counts.reserved})</option>
          </Select>
          <Btn variant="secondary" onClick={() => q.refetch()} disabled={q.isFetching}>Refresh</Btn>
        </div>
      </div>

      <div className="hk-raised mt-6 rounded-xl p-4">
        <form className="flex flex-wrap items-end gap-3" onSubmit={addTable}>
          <Field label="New table number">
            <Input type="number" min={1} max={999} step={1} required value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} className="w-36" />
          </Field>
          <Btn type="submit" disabled={add.isPending}>{add.isPending ? "Adding…" : "Add table"}</Btn>
        </form>
        {add.isError && <div className="mt-3"><ErrorBox message={errorMessage(add.error)} /></div>}
        {notice && <output className="mt-3 block text-sm text-[var(--hk-muted)]">{notice}</output>}
      </div>

      {q.isLoading && <Loading label="Loading tables…" />}
      {q.isError && <div className="mt-6"><ErrorBox message={errorMessage(q.error)} onRetry={() => q.refetch()} /></div>}
      {q.data && q.data.length === 0 && (
        <div className="mt-6"><Empty title="No tables yet" hint="Add your first table using the form above." /></div>
      )}
      {q.data && q.data.length > 0 && tables.length === 0 && (
        <div className="mt-6"><Empty title="No tables match" hint="Clear the search or filter." /></div>
      )}

      {q.data && tables.length > 0 && <div className="admin-card-well mt-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {pagedTables.items.map((t) => {
          const status: TableStatusKey = t.activeSession ? "occupied" : (t.status as TableStatusKey);
          const s = t.activeSession;
          return (
            <article key={t.id} className="hk-raised flex min-w-0 flex-col overflow-hidden rounded-2xl">
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--hk-muted)]">Dining table</p>
                    <h2 className="font-display mt-1 text-3xl font-bold tabular-nums">Table {t.tableNumber}</h2>
                  </div>
                  <TableStatusPill status={status} />
                </div>
                {s ? (
                  <>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-[var(--hk-line)] bg-[var(--hk-tint)] p-3">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--hk-muted)]">Session</p>
                        <p className="mt-1 text-sm font-semibold tabular-nums">#{s.sessionNumber}</p>
                      </div>
                      <div className="rounded-xl border border-[var(--hk-line)] bg-[var(--hk-tint)] p-3">
                        <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--hk-muted)]"><Clock3 size={11} aria-hidden="true" /> Started</p>
                        <p className="mt-1 text-sm font-semibold tabular-nums">{timeOnly(s.startedAt)}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="text-xs text-[var(--hk-muted)]">{s.orderCount} orders · {s.itemCount} items</span>
                      <span className="font-display text-lg font-bold tabular-nums">{money(s.totalCents)}</span>
                    </div>
                  </>
                ) : (
                  <p className="mt-4 min-h-10 text-sm leading-5 text-[var(--hk-muted)]">
                    {status === "reserved" ? "Held for a reservation." : "Ready for the next dine-in order."}
                  </p>
                )}
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--hk-line)] pt-3">
                  <Link href={`/admin/tables/${t.id}`} aria-label={`View table ${t.tableNumber}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg text-sm font-semibold text-[var(--hk-blue)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hk-blue)]">
                    {s ? <><ReceiptText size={15} aria-hidden="true" /> Open bill</> : <>View table <ArrowRight size={14} aria-hidden="true" /></>}
                  </Link>
                  {status !== "occupied" && (
                    <button type="button" aria-label={`Remove table ${t.tableNumber}`} className="table-remove-pill" onClick={() => { remove.reset(); setRemoving(t); }}>
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
        </div>
      </div>}
      {tables.length > 0 && <Pagination page={pagedTables.currentPage} totalItems={tables.length} onPageChange={setPage} />}
      <section className="mt-6">
        <Btn variant="secondary" aria-expanded={showArchived} onClick={() => { setShowArchived(!showArchived); setArchivedPage(1); }}>{showArchived ? "Hide removed tables" : "Show removed tables"}</Btn>
        {showArchived && (
          <div className="mt-3">
            {archived.isLoading && <Loading label="Loading removed tables…" />}
            {archived.isError && <ErrorBox message={errorMessage(archived.error)} onRetry={() => archived.refetch()} />}
            {archived.data?.length === 0 && <p className="text-sm text-[var(--hk-muted)]">No removed tables.</p>}
            {archived.data && archived.data.length > 0 && (
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {pagedArchived.items.map((t) => <li key={t.id}><Link className="block rounded-lg border border-[var(--hk-line)] bg-white p-3 text-sm font-semibold hover:underline" href={`/admin/tables/${t.id}`}>Table {t.tableNumber} · View history</Link></li>)}
              </ul>
            )}
            {archived.data && archived.data.length > 0 && <Pagination page={pagedArchived.currentPage} totalItems={archived.data.length} onPageChange={setArchivedPage} />}
          </div>
        )}
      </section>
      <Modal open={removing !== null} title={`Remove table ${removing?.tableNumber}?`} onClose={() => { if (!remove.isPending) setRemoving(null); }}>
        <p className="text-sm text-[var(--hk-muted)]">This table will no longer be available at checkout. Past bills are kept, and you can add this number again later.</p>
        {remove.isError && <div className="mt-3"><ErrorBox message={errorMessage(remove.error)} /></div>}
        <div className="mt-5 flex justify-end gap-2">
          <Btn variant="secondary" disabled={remove.isPending} onClick={() => setRemoving(null)}>Cancel</Btn>
          <Btn variant="danger" disabled={remove.isPending} onClick={confirmRemove}>{remove.isPending ? "Removing…" : "Remove table"}</Btn>
        </div>
      </Modal>
    </AdminLayout>
  );
}

export default Tables;
