"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { FiCheck, FiCreditCard, FiLoader, FiRefreshCw, FiX } from "react-icons/fi";
import { FaLandmark } from "react-icons/fa6";
import { toast } from "react-toastify";
import { server } from "@/lib/server";

const currency = (amount: number, code = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: code.toUpperCase(),
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);

const AdminDashboardWithdraw = () => {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [status, setStatus] = useState<"succeed" | "failed">("succeed");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(
        `${server}/withdraw/get-all-withdraw-request`,
        { withCredentials: true }
      );
      setWithdrawals(Array.isArray(data.withdraws) ? data.withdraws : []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Unable to load withdrawals.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const rows = useMemo(
    () =>
      withdrawals.map((item) => ({
        id: item._id,
        shopName: item.seller?.name || "Unknown shop",
        shopId: item.seller?._id || "—",
        amount: currency(item.amount, item.currency),
        method: item.method === "stripe" ? "Stripe" : "Bank transfer",
        status: item.status,
        createdAt: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—",
        raw: item,
      })),
    [withdrawals]
  );

  const columns: GridColDef[] = [
    { field: "id", headerName: "WITHDRAWAL ID", minWidth: 210, flex: 1.1 },
    { field: "shopName", headerName: "SELLER", minWidth: 160, flex: 0.9 },
    { field: "shopId", headerName: "SELLER ID", minWidth: 180, flex: 1 },
    { field: "amount", headerName: "AMOUNT", minWidth: 130, flex: 0.7 },
    { field: "method", headerName: "PAYOUT METHOD", minWidth: 150, flex: 0.8 },
    {
      field: "status",
      headerName: "STATUS",
      minWidth: 120,
      flex: 0.65,
      renderCell: (params) => (
        <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${
          params.value === "succeed"
            ? "bg-emerald-50 text-emerald-700"
            : params.value === "Failed"
            ? "bg-rose-50 text-rose-600"
            : "bg-amber-50 text-amber-700"
        }`}>
          {params.value}
        </span>
      ),
    },
    { field: "createdAt", headerName: "REQUESTED", minWidth: 130, flex: 0.65 },
    {
      field: "actions",
      headerName: "ACTION",
      minWidth: 110,
      sortable: false,
      filterable: false,
      renderCell: (params) =>
        ["Processing", "Refunding"].includes(params.row.status) ? (
          <button
            type="button"
            onClick={() => {
              setSelected(params.row.raw);
              setStatus(params.row.status === "Refunding" ? "failed" : "succeed");
            }}
            title="Review withdrawal"
            aria-label={`Review withdrawal for ${params.row.shopName}`}
            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-[#0a2e5c] hover:bg-blue-100"
          >
            Review
          </button>
        ) : (
          <span className="text-xs text-slate-400">Complete</span>
        ),
    },
  ];

  const updateWithdrawal = async () => {
    if (!selected || processing) return;
    setProcessing(true);
    try {
      await axios.put(
        `${server}/withdraw/update-withdraw-request/${selected._id}`,
        { status },
        { withCredentials: true }
      );
      toast.success(
        status === "failed"
          ? "Withdrawal rejected and seller balance restored."
          : selected.method === "stripe"
          ? "Funds transferred to the seller's Stripe account."
          : "Withdrawal marked as paid."
      );
      setSelected(null);
      await refresh();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Unable to process this withdrawal.");
      await refresh();
    } finally {
      setProcessing(false);
    }
  };

  const destination = selected?.destination;

  return (
    <main className="min-h-screen min-w-0 bg-[#f5f7fb] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px]">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-600">Finance management</p>
            <h1 className="mt-2 text-2xl font-extrabold text-[#0a2e5c] sm:text-3xl">Withdrawals</h1>
            <p className="mt-1 text-sm text-slate-500">Review payout destinations, send Stripe transfers, and reconcile bank payouts.</p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => void refresh()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </header>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <DataGrid
            rows={rows}
            columns={columns}
            loading={loading}
            autoHeight
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
            sx={{
              border: 0,
              fontFamily: "inherit",
              "& .MuiDataGrid-columnHeaders": { backgroundColor: "#f8fafc", borderBottom: "1px solid #e2e8f0" },
              "& .MuiDataGrid-columnHeaderTitle": { fontWeight: 800, fontSize: 11, color: "#64748b" },
              "& .MuiDataGrid-cell": { borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center" },
              "& .MuiDataGrid-footerContainer": { borderTop: "1px solid #e2e8f0" },
            }}
          />
        </section>
      </div>

      {selected && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
          <section role="dialog" aria-modal="true" aria-labelledby="withdrawal-review-title" className="my-auto w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <header className="flex items-start justify-between gap-4 bg-[#0a2e5c] px-6 py-5 text-white">
              <div>
                <h2 id="withdrawal-review-title" className="text-xl font-extrabold">Review payout request</h2>
                <p className="mt-1 text-sm text-blue-100">{selected.seller?.name} · {currency(selected.amount, selected.currency)}</p>
              </div>
              <button type="button" aria-label="Close" disabled={processing} onClick={() => setSelected(null)} className="rounded-lg p-2 hover:bg-white/10 disabled:opacity-50"><FiX size={20} /></button>
            </header>

            <div className="space-y-5 p-6">
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <span className="mt-0.5 text-[#0a2e5c]">{selected.method === "stripe" ? <FiCreditCard size={20} /> : <FaLandmark size={20} />}</span>
                <div className="min-w-0 text-sm">
                  <p className="font-bold text-slate-800">{selected.method === "stripe" ? "Stripe Connect" : "Bank transfer"}</p>
                  {selected.method === "stripe" ? (
                    <p className="mt-1 break-all text-slate-600">Connected account: {destination?.stripeAccountId || "Unavailable"}</p>
                  ) : (
                    <div className="mt-1 space-y-1 text-slate-600">
                      <p>{destination?.bankName} · {destination?.bankCountry}</p>
                      <p>Account name: {destination?.bankHolderName || "Not provided"}</p>
                      <p>Account number: {destination?.bankAccountNumber || "Not provided"}</p>
                      <p>SWIFT/BIC: {destination?.bankSwiftCode || "Not provided"}</p>
                    </div>
                  )}
                </div>
              </div>

              <p className="text-xs leading-5 text-slate-500">
                {selected.method === "stripe"
                  ? "Approving sends an idempotent transfer from the platform Stripe balance to the seller's connected Stripe balance. Stripe then pays out according to that account's payout settings."
                  : "Confirm only after you have sent the bank payment. Rejecting returns the reserved amount to the seller's available balance."}
              </p>

              <label className="block text-sm font-bold text-slate-700" htmlFor="withdraw-status">Decision</label>
              <select id="withdraw-status" value={status} onChange={(event) => setStatus(event.target.value as "succeed" | "failed")} disabled={processing} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-400">
                <option value="succeed">{selected.method === "stripe" ? "Send to Stripe" : "Mark as paid"}</option>
                <option value="failed">Reject and return balance</option>
              </select>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button type="button" disabled={processing} onClick={() => setSelected(null)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Cancel</button>
                <button type="button" disabled={processing} onClick={() => void updateWithdrawal()} className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white disabled:opacity-60 ${status === "failed" ? "bg-rose-600 hover:bg-rose-700" : "bg-[#0a2e5c] hover:bg-[#123d75]"}`}>
                  {processing ? <FiLoader className="animate-spin" /> : status === "failed" ? <FiX /> : <FiCheck />}
                  {processing ? "Processing..." : status === "failed" ? "Reject request" : selected.method === "stripe" ? "Send to Stripe" : "Confirm paid"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};

export default AdminDashboardWithdraw;
