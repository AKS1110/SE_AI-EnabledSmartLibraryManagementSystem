import { useEffect, useState } from "react";

import { api, errorMessage } from "../api";

interface OverdueRow {
  issue_id: number;
  student_name: string;
  roll_no: string;
  asset_name: string;
  due_date: string;
  days_late: number;
  fine_amount: number;
}

interface DemandRow {
  category: string;
  search_count: number;
  available_copies: number;
  total_copies: number;
  high_demand_low_stock: boolean;
  recommendation: string;
}

interface RunSummary {
  overdue_loans: number;
  fines_created: number;
  notifications_created: number;
}

const fetchAll = () =>
  Promise.all([
    api<OverdueRow[]>("/api/admin/overdue"),
    api<DemandRow[]>("/api/admin/demand"),
  ]);

function Tile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function LibrarianDashboard() {
  const [overdue, setOverdue] = useState<OverdueRow[]>([]);
  const [demand, setDemand] = useState<DemandRow[]>([]);
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);

  useEffect(() => {
    let active = true;

    fetchAll()
      .then(([o, d]) => {
        if (active) {
          setOverdue(o);
          setDemand(d);
        }
      })
      .catch((e) => {
        if (active) setError(errorMessage(e));
      });

    return () => {
      active = false;
    };
  }, []);

  const runCheck = async () => {
    setRunning(true);
    setError("");

    try {
      setSummary(
        await api<RunSummary>("/api/cron/monitor-overdues", { method: "POST" })
      );
      const [o, d] = await fetchAll();
      setOverdue(o);
      setDemand(d);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setRunning(false);
    }
  };

  const totalFines = overdue.reduce((sum, row) => sum + row.fine_amount, 0);
  const flagged = demand.filter((row) => row.high_demand_low_stock).length;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Librarian Portal
            </p>
            <h1 className="text-xl font-bold">Library Monitoring</h1>
          </div>

          <button
            type="button"
            onClick={runCheck}
            disabled={running}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {running ? "Running..." : "Run overdue check"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-7">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {summary && (
          <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
            Check finished: {summary.overdue_loans} overdue loan(s),{" "}
            {summary.fines_created} new fine record(s),{" "}
            {summary.notifications_created} new notification(s).
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <Tile label="Overdue loans" value={overdue.length} />
          <Tile label="Fines accrued" value={`₹${totalFines}`} />
          <Tile label="High-demand categories" value={flagged} />
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <h2 className="border-b border-slate-100 px-5 py-4 text-sm font-bold">
            Overdue loans
          </h2>

          {overdue.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">
              No overdue loans right now.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">Book</th>
                    <th className="px-5 py-3">Due</th>
                    <th className="px-5 py-3">Days late</th>
                    <th className="px-5 py-3">Fine</th>
                  </tr>
                </thead>
                <tbody>
                  {overdue.map((row) => (
                    <tr key={row.issue_id} className="border-t border-slate-100">
                      <td className="px-5 py-3">
                        <p className="font-semibold">{row.student_name}</p>
                        <p className="text-xs text-slate-400">{row.roll_no}</p>
                      </td>
                      <td className="px-5 py-3">{row.asset_name}</td>
                      <td className="px-5 py-3">{row.due_date}</td>
                      <td className="px-5 py-3 font-semibold text-red-600">
                        {row.days_late}
                      </td>
                      <td className="px-5 py-3">₹{row.fine_amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <h2 className="border-b border-slate-100 px-5 py-4 text-sm font-bold">
            Demand analysis and purchase recommendations
          </h2>

          {demand.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">
              No search activity recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Searches</th>
                    <th className="px-5 py-3">Available / total</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Recommendation</th>
                  </tr>
                </thead>
                <tbody>
                  {demand.map((row) => (
                    <tr key={row.category} className="border-t border-slate-100">
                      <td className="px-5 py-3 font-semibold">{row.category}</td>
                      <td className="px-5 py-3">{row.search_count}</td>
                      <td className="px-5 py-3">
                        {row.available_copies} / {row.total_copies}
                      </td>
                      <td className="px-5 py-3">
                        {row.high_demand_low_stock ? (
                          <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
                            High demand / low stock
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                            Normal
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3">{row.recommendation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default LibrarianDashboard;
