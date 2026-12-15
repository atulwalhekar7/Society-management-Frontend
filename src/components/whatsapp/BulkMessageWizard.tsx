import { useState } from "react";
import Modal from "@/components/common/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { getReadiness, customPreview, customLinks, customSendAuto } from "@/api/whatsappGroups.api";

interface BulkMessageWizardProps {
  open: boolean;
  onClose: () => void;
  selectedRows?: any[];
}

export default function BulkMessageWizard({ open, onClose, selectedRows = [] }: BulkMessageWizardProps) {
  const [step, setStep] = useState(1);
  const [recipientMode, setRecipientMode] = useState("selected");
  const [audienceGroupId, setAudienceGroupId] = useState("");
  const [audience, setAudience] = useState("both");
  const [text, setText] = useState("Hi {name}, this is an update from {society}.");
  const [samples, setSamples] = useState<any[]>([]);
  const [counts, setCounts] = useState<any>(null);
  const [totalRecipients, setTotalRecipients] = useState(0);
  const [cloudReady, setCloudReady] = useState(false);
  const [reason, setReason] = useState("");
  const [links, setLinks] = useState<any[]>([]);
  const [cursor, setCursor] = useState(0);
  const [sentCount, setSentCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [guidedRunning, setGuidedRunning] = useState(false);

  const loadReadiness = async () => {
    const r = await getReadiness();
    setCloudReady(r.cloudReady);
    setReason(r.reason || "");
  };

  const handlePreview = async () => {
    const body: any = { text };
    if (recipientMode === "selected") body.houseIds = selectedRows.map((r) => r._id || r.house?._id).filter(Boolean);
    else if (recipientMode === "group") body.audienceGroupId = audienceGroupId;
    else body.audience = audience;
    try {
      const res = await customPreview(body);
      setSamples(res.samples || []);
      setCounts(res.counts);
      setTotalRecipients(res.totalRecipients || 0);
      setStep(3);
    } catch (e) {
      // ignore
    }
  };

  const handleAuto = async () => {
    const body: any = { text };
    if (recipientMode === "selected") body.houseIds = selectedRows.map((r) => r._id || r.house?._id).filter(Boolean);
    else if (recipientMode === "group") body.audienceGroupId = audienceGroupId;
    else body.audience = audience;
    try {
      await customSendAuto(body);
    } catch (e) {
      // ignore
    }
  };

  const handleManual = async () => {
    const body: any = { text };
    if (recipientMode === "selected") body.houseIds = selectedRows.map((r) => r._id || r.house?._id).filter(Boolean);
    else if (recipientMode === "group") body.audienceGroupId = audienceGroupId;
    else body.audience = audience;
    try {
      const res = await customLinks(body);
      setLinks(res.links || []);
      setCursor(0);
      setSentCount(0);
      setSkippedCount(0);
      setGuidedRunning(true);
      if (res.links?.length) window.open(res.links[0].waLink, "_blank", "noopener,noreferrer");
    } catch (e) {
      // ignore
    }
  };

  const markSentAndNext = () => {
    setSentCount((c) => c + 1);
    const next = cursor + 1;
    if (next < links.length) {
      setCursor(next);
      window.open(links[next].waLink, "_blank", "noopener,noreferrer");
    } else {
      setGuidedRunning(false);
    }
  };

  const skip = () => {
    setSkippedCount((c) => c + 1);
    const next = cursor + 1;
    if (next < links.length) setCursor(next);
    else setGuidedRunning(false);
  };

  return (
    <Modal open={open} title="Bulk message" onClose={onClose} footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      {step === 1 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700">Recipients</p>
          <Select label="Mode" options={[{ value: "selected", label: "Selected rows" }, { value: "group", label: "Audience group" }, { value: "filters", label: "Current filters" }]} value={recipientMode} onChange={(e) => setRecipientMode(e.target.value)} />
          {recipientMode === "group" && <Input label="Audience group id" value={audienceGroupId} onChange={(e) => setAudienceGroupId(e.target.value)} />}
          {recipientMode === "filters" && <Select label="Audience" options={[{ value: "owners", label: "Owners" }, { value: "tenants", label: "Tenants" }, { value: "both", label: "Both" }]} value={audience} onChange={(e) => setAudience(e.target.value)} />}
          <Button onClick={() => setStep(2)}>Next</Button>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700">Message</p>
          <Textarea label="Text" value={text} onChange={(e) => setText(e.target.value)} rows={6} />
          <p className="text-xs text-slate-500">Use {"{name}"} {"{house}"} {"{society}"} variables.</p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
            <Button onClick={handlePreview}>Preview</Button>
          </div>
        </div>
      )}
      {step === 3 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700">Preview (3 samples) · {totalRecipients} recipients</p>
          {counts && (
            <p className="text-xs text-slate-500">willSend: {counts.willSend ?? 0} · noPhone: {counts.noPhone ?? 0} · optedOut: {counts.optedOut ?? 0} · duplicates: {counts.duplicatePhone ?? 0}</p>
          )}
          <div className="space-y-2">
            {samples.map((s, i) => (
              <div key={i} className="rounded-xl border border-slate-200 p-3 text-xs">
                <p className="font-medium text-slate-900">{s.houseNo} · {s.name}</p>
                <pre className="mt-1 whitespace-pre-wrap text-slate-600">{s.text}</pre>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setStep(2)}>Back</Button>
            <Button onClick={() => { loadReadiness(); setStep(4); }}>Next</Button>
          </div>
        </div>
      )}
      {step === 4 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700">Send mode</p>
          <Button
            onClick={handleAuto}
            disabled={!cloudReady}
          >
            Send automatically (WhatsApp API)
          </Button>
          {!cloudReady && <p className="text-xs text-amber-600">{reason || "Cloud not ready"}</p>}
          {cloudReady && <p className="text-xs text-slate-500">Test mode: only allowed numbers will receive.</p>}
          <Button variant="secondary" onClick={handleManual}>Send manually (guided)</Button>
          {guidedRunning && (
            <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3">
              <p className="text-sm font-medium text-indigo-700">Owner {cursor + 1} of {links.length}</p>
              <div className="mt-2 flex gap-2">
                <Button size="sm" onClick={markSentAndNext}>Sent, Next</Button>
                <Button size="sm" variant="secondary" onClick={skip}>Skip</Button>
              </div>
              <p className="mt-2 text-xs text-slate-500">Sent: {sentCount} · Skipped: {skippedCount}</p>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}