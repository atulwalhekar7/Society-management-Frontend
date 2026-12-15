import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { getErrorMessage } from "@/api/axios";
import { getShareUpdates, markShareSent } from "@/api/share.api";
import type { ShareUpdateRow } from "@/api/share.api";
import PeriodSelector, { usePeriodQuery } from "@/components/reports/PeriodSelector";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { DataTable } from "@/components/ui/DataTable";
import Badge from "@/components/common/Badge";
import Loader from "@/components/common/Loader";
import Modal from "@/components/common/Modal";
import BulkMessageWizard from "@/components/whatsapp/BulkMessageWizard";

const TABS = [
  { id: "maintenance", label: "Maintenance" },
  { id: "share", label: "Shares" },
];

export default function ShareUpdates() {
  const pq = usePeriodQuery();
  const [params, setParams] = useSearchParams();
  const kind = (params.get("kind") as "maintenance" | "share") || "maintenance";
  const setKind = (k: string) => {
    const next = new URLSearchParams(params);
    next.set("kind", k);
    setParams(next);
  };

  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<ShareUpdateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sentSet, setSentSet] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const [previewRow, setPreviewRow] = useState<ShareUpdateRow | null>(null);
  const [previewText, setPreviewText] = useState("");

  // Bulk send state
  const [bulkOpen, setBulkOpen] = useState(false);
  const [includeSent, setIncludeSent] = useState(false);
  const [queue, setQueue] = useState<ShareUpdateRow[]>([]);
  const [cursor, setCursor] = useState(0);
  const [bulkRunning, setBulkRunning] = useState(false);
  const [bulkPaused, setBulkPaused] = useState(false);
  const [bulkResult, setBulkResult] = useState<{ sent: number; skipped: number; remaining: number } | null>(null);
  const [bulkSentCount, setBulkSentCount] = useState(0);
  const [bulkSkippedCount, setBulkSkippedCount] = useState(0);

  const [wizardOpen, setWizardOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getShareUpdates({
        kind,
        year: pq.year,
        month: pq.period === "monthly" ? pq.month : undefined,
        status: status || undefined,
        search: search || undefined,
        limit: 100,
      });
      setRows(res.updates);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, pq.year, pq.period, pq.month, status, search]);

  const isSent = (r: ShareUpdateRow) => r.alreadySent || sentSet.has(`${r.house._id}-${r.kind}-${r.period}`);

  const statusBadgeVariant = (s: string) => (s === "paid" ? "green" : s === "partial" ? "blue" : s === "no_due" ? "gray" : "amber");

  const handleSend = async (r: ShareUpdateRow, textOverride?: string) => {
    const text = textOverride ?? r.text;
    const base = r.waLink.split("?text=")[0];
    const link = `${base}?text=${encodeURIComponent(text)}`;
    window.open(link, "_blank", "noopener,noreferrer");
    try {
      await markShareSent([{ houseId: r.house._id, kind: r.kind, period: r.period }]);
      setSentSet((s) => new Set(s).add(`${r.house._id}-${r.kind}-${r.period}`));
      toast.success("Marked as sent");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const openPreview = (r: ShareUpdateRow) => {
    setPreviewRow(r);
    setPreviewText(r.text);
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  };

  const selectAllOnPage = () => {
    if (selected.size === rows.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(rows.map((r) => r.house._id)));
    }
  };

  // Bulk send queue
  const buildQueue = () => {
    const base = selected.size > 0 ? rows.filter((r) => selected.has(r.house._id)) : rows;
    const filtered = base.filter((r) => (includeSent ? true : !isSent(r)));
    return filtered;
  };

  const openBulk = () => {
    const q = buildQueue();
    setQueue(q);
    setCursor(0);
    setBulkSentCount(0);
    setBulkSkippedCount(0);
    setBulkResult(null);
    setBulkPaused(false);
    setBulkRunning(false);
    setBulkOpen(true);
  };

  const startBulk = () => {
    if (queue.length === 0) return;
    setBulkRunning(true);
    setBulkPaused(false);
    // open first link directly in click handler
    const first = queue[0];
    const link = first.waLink.split("?text=")[0] + "?text=" + encodeURIComponent(first.text);
    window.open(link, "_blank", "noopener,noreferrer");
  };

  const markCurrentSentAndNext = async () => {
    const current = queue[cursor];
    if (!current) return;
    try {
      await markShareSent([{ houseId: current.house._id, kind: current.kind, period: current.period }]);
      setSentSet((s) => new Set(s).add(`${current.house._id}-${current.kind}-${current.period}`));
      setBulkSentCount((c) => c + 1);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    const next = cursor + 1;
    if (next >= queue.length) {
      setBulkRunning(false);
      setBulkResult({ sent: bulkSentCount + 1, skipped: bulkSkippedCount, remaining: 0 });
    } else {
      setCursor(next);
      const link = queue[next].waLink.split("?text=")[0] + "?text=" + encodeURIComponent(queue[next].text);
      window.open(link, "_blank", "noopener,noreferrer");
    }
  };

  const skipCurrent = () => {
    setBulkSkippedCount((c) => c + 1);
    const next = cursor + 1;
    if (next >= queue.length) {
      setBulkRunning(false);
      setBulkResult({ sent: bulkSentCount, skipped: bulkSkippedCount + 1, remaining: 0 });
    } else {
      setCursor(next);
    }
  };

  const pauseBulk = () => setBulkPaused(true);
  const resumeBulk = () => {
    setBulkPaused(false);
    const current = queue[cursor];
    if (current) {
      const link = current.waLink.split("?text=")[0] + "?text=" + encodeURIComponent(current.text);
      window.open(link, "_blank", "noopener,noreferrer");
    }
  };

  const stopBulk = () => {
    setBulkRunning(false);
    setBulkPaused(false);
    const remaining = queue.length - cursor;
    setBulkResult({ sent: bulkSentCount, skipped: bulkSkippedCount, remaining });
  };

  const noPhoneCount = rows.filter((r) => !r.hasPhone).length;
  const alreadySentCount = rows.filter(isSent).length;

  const columns = useMemo(
    () => [
      {
        key: "select",
        header: "",
        render: (r: ShareUpdateRow) => (
          <input
            type="checkbox"
            checked={selected.has(r.house._id)}
            onChange={() => toggleSelect(r.house._id)}
          />
        ),
      },
      { key: "house", header: "House", render: (r: ShareUpdateRow) => <span className="font-medium text-slate-900">{r.house.houseNo}</span> },
      { key: "owner", header: "Owner", render: (r: ShareUpdateRow) => <span className="text-slate-700">{r.ownerName}</span> },
      { key: "phone", header: "Phone", render: (r: ShareUpdateRow) => r.hasPhone ? <span className="text-slate-700">{r.phone}</span> : <span className="text-slate-400">No phone</span> },
      { key: "period", header: "Period", render: (r: ShareUpdateRow) => <span className="text-slate-700">{r.period || "-"}</span> },
      { key: "amount", header: "Amount", render: (r: ShareUpdateRow) => <span className="text-slate-900">{r.amount.toLocaleString("en-IN")}</span> },
      { key: "paid", header: "Paid", render: (r: ShareUpdateRow) => <span className="text-slate-700">{r.paid.toLocaleString("en-IN")}</span> },
      { key: "balance", header: "Balance", render: (r: ShareUpdateRow) => <span className="font-medium text-slate-900">{r.balance.toLocaleString("en-IN")}</span> },
      {
        key: "status",
        header: "Status",
        render: (r: ShareUpdateRow) => (
          <div className="flex items-center gap-1">
            <Badge variant={statusBadgeVariant(r.status)}>{r.status === "no_due" ? "No due" : r.status}</Badge>
            {isSent(r) && <Badge variant="indigo">Sent</Badge>}
          </div>
        ),
      },
      {
        key: "actions",
        header: "",
        render: (r: ShareUpdateRow) => (
          <div className="flex items-center gap-1.5">
            <Button size="sm" variant="secondary" onClick={() => openPreview(r)}>Preview</Button>
            <Button size="sm" leftIcon="externalLink" disabled={!r.hasPhone} onClick={() => handleSend(r)}>
              Send on WhatsApp
            </Button>
          </div>
        ),
      },
    ],
    [sentSet, rows, selected]
  );

  const current = queue[cursor];

  return (
    <div>
      <PageHeader
        title="Share Update"
        subtitle="Send maintenance and share updates to residents via WhatsApp"
        actions={
          <div className="flex flex-col items-end gap-1">
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setWizardOpen(true)}>Bulk message</Button>
              <Button onClick={openBulk} disabled={rows.length === 0}>
                {selected.size > 0 ? `Bulk send (${selected.size} selected)` : "Bulk send"}
              </Button>
            </div>
            <span className="text-xs text-slate-500">Guided bulk opens one chat at a time because WhatsApp requires you to press Send.</span>
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setKind(t.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${kind === t.id ? "bg-indigo-600 text-white" : "bg-white text-slate-600 border border-slate-300"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card className="mb-4">
        <div className="flex flex-wrap items-end gap-3">
          <PeriodSelector />
          <Select
            label="Status"
            options={[
              { value: "", label: "All" },
              { value: "pending", label: "Pending" },
              { value: "partial", label: "Partial" },
              { value: "paid", label: "Paid" },
              { value: "no_due", label: "No due" },
            ]}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
          <Input label="Search" placeholder="House / owner / period" value={search} onChange={(e) => setSearch(e.target.value)} leftIcon="search" />
        </div>
      </Card>

      {loading ? (
        <Loader />
      ) : (
        <>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={rows.length > 0 && selected.size === rows.length} onChange={selectAllOnPage} />
            <span className="text-slate-600">Select all on this page</span>
          </div>
          <DataTable
          columns={columns}
          data={rows}
          keyExtractor={(r) => `${r.house._id}-${r.kind}-${r.period}`}
          loading={loading}
          emptyMessage="No updates for this period."
          emptyIcon="megaphone"
          striped
          hoverable
        />
      </>
      )}

      {/* Preview modal */}
      <Modal
        open={!!previewRow}
        title={`Preview message · ${previewRow?.house.houseNo ?? ""}`}
        onClose={() => setPreviewRow(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPreviewRow(null)}>Cancel</Button>
            <Button onClick={() => { if (previewRow) handleSend(previewRow, previewText); setPreviewRow(null); }} disabled={!previewRow?.hasPhone}>
              Send on WhatsApp
            </Button>
          </>
        }
      >
        <textarea
          className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          rows={10}
          value={previewText}
          onChange={(e) => setPreviewText(e.target.value)}
        />
        <p className="mt-2 text-xs text-slate-500">Editing here updates the link used to send.</p>
      </Modal>

      {/* Bulk send modal */}
      <Modal
        open={bulkOpen}
        title={`Send to ${queue.length} owners`}
        onClose={() => { setBulkOpen(false); setBulkRunning(false); setBulkPaused(false); }}
        footer={
          bulkResult ? (
            <Button onClick={() => { setBulkOpen(false); setBulkResult(null); }}>Done</Button>
          ) : bulkRunning ? (
            <>
              <Button variant="secondary" onClick={pauseBulk} disabled={bulkPaused}>Pause</Button>
              <Button variant="danger" onClick={stopBulk}>Stop</Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setBulkOpen(false)}>Cancel</Button>
              <Button onClick={startBulk} disabled={queue.length === 0}>Start</Button>
            </>
          )
        }
      >
        {!bulkResult ? (
          <>
            <div className="mb-3 grid grid-cols-2 gap-2 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={includeSent} onChange={(e) => setIncludeSent(e.target.checked)} />
                Include already sent
              </label>
              <div className="text-slate-500">
                Rows to send: {queue.length} · Already sent (excluded): {alreadySentCount} · No phone (skipped): {noPhoneCount}
              </div>
            </div>
            {bulkRunning && current && (
              <div className="mb-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3">
                <div className="mb-2 text-sm font-medium text-indigo-700">
                  Owner {cursor + 1} of {queue.length}: {current.house.houseNo}, {current.ownerName}
                </div>
                <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-indigo-100">
                  <div
                    className="h-full bg-indigo-600 transition-all"
                    style={{ width: `${((cursor) / queue.length) * 100}%` }}
                  />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={markCurrentSentAndNext} disabled={bulkPaused}>Sent, Next</Button>
                  <Button size="sm" variant="secondary" onClick={skipCurrent} disabled={bulkPaused}>Skip</Button>
                  {bulkPaused && <Button size="sm" onClick={resumeBulk}>Resume</Button>}
                </div>
              </div>
            )}
            <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200">
              {queue.map((r, i) => (
                <div key={`${r.house._id}-${i}`} className={`flex items-center justify-between px-3 py-2 text-sm ${i === cursor && bulkRunning ? "bg-indigo-50" : ""}`}>
                  <span>{r.house.houseNo} · {r.ownerName}</span>
                  <span className="text-xs text-slate-500">{r.hasPhone ? (isSent(r) ? "Sent" : "Pending") : "No phone"}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="space-y-2 text-sm">
            <p>Sent: {bulkResult.sent}</p>
            <p>Skipped: {bulkResult.skipped}</p>
            <p>Remaining: {bulkResult.remaining}</p>
          </div>
        )}
      </Modal>
      <BulkMessageWizard open={wizardOpen} onClose={() => setWizardOpen(false)} selectedRows={rows.filter((r) => selected.has(r.house._id))} />
    </div>
  );
}