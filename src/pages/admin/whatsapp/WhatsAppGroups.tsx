import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Modal from "@/components/common/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Tabs } from "@/components/ui/Tabs";
import Loader from "@/components/common/Loader";
import toast from "react-hot-toast";
import { getErrorMessage } from "@/api/axios";
import {
  listAudienceGroups,
  createAudienceGroup,
  updateAudienceGroup,
  deleteAudienceGroup,
  getAudienceMembers,
} from "@/api/whatsappGroups.api";
import type { AudienceGroup } from "@/api/whatsappGroups.api";
import { getShareContent } from "@/api/share.api";

const TABS = [
  { id: "saved", label: "Saved Groups" },
  { id: "audience", label: "Audience Groups" },
];

const MESSAGE_TYPES = [
  { value: "news", label: "News" },
  { value: "event", label: "Event" },
  { value: "meeting", label: "Meeting" },
  { value: "notice", label: "Notice" },
  { value: "custom", label: "Custom text" },
];

export default function WhatsAppGroups() {
  const [tab, setTab] = useState("saved");

  // Saved groups share modal
  const [shareOpen, setShareOpen] = useState(false);
  const [shareText, setShareText] = useState("");
  const [shareType, setShareType] = useState("custom");
  const [shareId, setShareId] = useState("");
  const [groupLink, setGroupLink] = useState("");

  // Audience groups
  const [audGroups, setAudGroups] = useState<AudienceGroup[]>([]);
  const [audLoading, setAudLoading] = useState(false);
  const [audError, setAudError] = useState("");
  const [audModalOpen, setAudModalOpen] = useState(false);
  const [editingAud, setEditingAud] = useState<AudienceGroup | null>(null);
  const [audName, setAudName] = useState("");
  const [audMode, setAudMode] = useState<"rule" | "manual">("rule");
  const [audAudience, setAudAudience] = useState("both");
  const [audHouseIds, setAudHouseIds] = useState("");
  const [savingAud, setSavingAud] = useState(false);

  const [membersOpen, setMembersOpen] = useState(false);
  const [membersData, setMembersData] = useState<any>(null);
  const [membersLoading, setMembersLoading] = useState(false);

  // Saved groups modal
  const [groupModalOpen, setGroupModalOpen] = useState(false);

  const loadAudience = async () => {
    setAudLoading(true);
    setAudError("");
    try {
      const res = await listAudienceGroups();
      setAudGroups(res.groups || []);
    } catch (e) {
      setAudError(getErrorMessage(e));
    } finally {
      setAudLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "audience") loadAudience();
  }, [tab]);

  const openShare = async (link: string) => {
    setGroupLink(link);
    setShareOpen(true);
    if (shareType !== "custom" && shareId) {
      try {
        const r = await getShareContent(shareType as any, shareId);
        setShareText(r.text);
      } catch {
        setShareText("");
      }
    }
  };

  const openAudCreate = () => {
    setEditingAud(null);
    setAudName("");
    setAudMode("rule");
    setAudAudience("both");
    setAudHouseIds("");
    setAudModalOpen(true);
  };

  const openAudEdit = (g: AudienceGroup) => {
    setEditingAud(g);
    setAudName(g.name);
    setAudMode(g.mode);
    setAudAudience(g.rule?.audience || "both");
    setAudHouseIds((g.houseIds || []).join(", "));
    setAudModalOpen(true);
  };

  const saveAud = async () => {
    setSavingAud(true);
    try {
      const body: any = { name: audName, mode: audMode };
      if (audMode === "rule") body.rule = { audience: audAudience };
      else body.houseIds = audHouseIds.split(",").map((s) => s.trim()).filter(Boolean);
      if (editingAud) {
        await updateAudienceGroup(editingAud._id, body);
        toast.success("Updated");
      } else {
        await createAudienceGroup(body);
        toast.success("Created");
      }
      setAudModalOpen(false);
      loadAudience();
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setSavingAud(false);
    }
  };

  const deleteAud = async (g: AudienceGroup) => {
    if (!confirm(`Delete "${g.name}"?`)) return;
    try {
      await deleteAudienceGroup(g._id);
      toast.success("Deleted");
      loadAudience();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const viewMembers = async (g: AudienceGroup) => {
    setMembersOpen(true);
    setMembersData(null);
    setMembersLoading(true);
    try {
      const res = await getAudienceMembers(g._id);
      setMembersData(res);
    } catch (e) {
      toast.error(getErrorMessage(e));
      setMembersOpen(false);
    } finally {
      setMembersLoading(false);
    }
  };

  const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div>
      <PageHeader title="WhatsApp Groups" subtitle="Groups on your phone cannot be read by the app. Save the group here, then share with one click." />
      <Tabs tabs={TABS} activeTab={tab} onChange={setTab} />
      <div className="mt-4">
        {tab === "saved" ? (
          <div>
            <div className="mb-4 flex justify-end">
              <Button leftIcon="plus" onClick={() => setGroupModalOpen(true)}>Add group</Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Card>
                <p className="font-semibold text-slate-900">Saved groups appear here</p>
                <p className="mt-1 text-sm text-slate-500">Add a group with name, type, invite link and notes.</p>
                <div className="mt-3">
                  <Button size="sm" onClick={() => openShare("")}>Share message to group</Button>
                </div>
              </Card>
            </div>
          </div>
        ) : (
          <div>
            <p className="mb-3 text-xs text-slate-500">Audience groups are defined by rules or manual house selection.</p>
            <div className="mb-4 flex justify-end">
              <Button leftIcon="plus" onClick={openAudCreate}>Create audience group</Button>
            </div>
            {audLoading ? (
              <Loader />
            ) : audError ? (
              <p className="text-sm text-red-600">{audError}</p>
            ) : audGroups.length === 0 ? (
              <p className="text-sm text-slate-500">No audience groups yet</p>
            ) : (
              <div className="space-y-2">
                {audGroups.map((g) => (
                  <Card key={g._id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">{g.name}</p>
                      <p className="text-xs text-slate-500">{g.mode === "rule" ? "Rule" : "Manual"} · {g.memberCount ?? 0} members</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => viewMembers(g)}>View members</Button>
                      <Button size="sm" variant="secondary" onClick={() => openAudEdit(g)}>Edit</Button>
                      <Button size="sm" variant="danger" onClick={() => deleteAud(g)}>Delete</Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add saved group modal */}
      <Modal open={groupModalOpen} title="Add group" onClose={() => setGroupModalOpen(false)} footer={<Button onClick={() => setGroupModalOpen(false)}>Save</Button>}>
        <div className="space-y-3">
          <Input label="Name" placeholder="Group name" />
          <Select label="Type" options={[{ value: "residents", label: "Residents" }, { value: "committee", label: "Committee" }, { value: "wing", label: "Wing" }, { value: "other", label: "Other" }]} value="residents" onChange={() => {}} />
          <Input label="Invite link" placeholder="https://chat.whatsapp.com/..." />
          <Textarea label="Notes" placeholder="Notes" />
        </div>
      </Modal>

      {/* Share message to group modal */}
      <Modal open={shareOpen} title="Share message to group" onClose={() => setShareOpen(false)} footer={
        <>
          <Button variant="secondary" onClick={() => navigator.clipboard.writeText(shareText)}>Copy</Button>
          {groupLink && <a href={groupLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Open group link</a>}
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700">Open WhatsApp</a>
        </>
      }>
        <div className="space-y-3">
          <Select label="Message type" options={MESSAGE_TYPES} value={shareType} onChange={(e) => setShareType(e.target.value)} />
          {shareType !== "custom" && <Input label="Content id" placeholder="Paste the news/event/meeting/notice id" value={shareId} onChange={(e) => setShareId(e.target.value)} />}
          <Button size="sm" variant="secondary" onClick={() => openShare(groupLink)}>Fetch preview</Button>
          <Textarea label="Preview (editable)" value={shareText} onChange={(e) => setShareText(e.target.value)} rows={8} />
        </div>
      </Modal>

      {/* Audience create/edit modal */}
      <Modal open={audModalOpen} title={editingAud ? "Edit audience group" : "Create audience group"} onClose={() => setAudModalOpen(false)} footer={
        <>
          <Button variant="secondary" onClick={() => setAudModalOpen(false)}>Cancel</Button>
          <Button onClick={saveAud} loading={savingAud} disabled={savingAud}>Save</Button>
        </>
      }>
        <div className="space-y-3">
          <Input label="Name" value={audName} onChange={(e) => setAudName(e.target.value)} />
          <Select label="Mode" options={[{ value: "rule", label: "Rule" }, { value: "manual", label: "Manual" }]} value={audMode} onChange={(e) => setAudMode(e.target.value as any)} />
          {audMode === "rule" && (
            <Select label="Audience" options={[{ value: "owners", label: "Owners" }, { value: "tenants", label: "Tenants" }, { value: "both", label: "Both" }]} value={audAudience} onChange={(e) => setAudAudience(e.target.value)} />
          )}
          {audMode === "manual" && (
            <Textarea label="House ids (comma separated)" value={audHouseIds} onChange={(e) => setAudHouseIds(e.target.value)} rows={3} />
          )}
        </div>
      </Modal>

      {/* Members modal */}
      <Modal open={membersOpen} title="Members" onClose={() => setMembersOpen(false)} footer={<Button onClick={() => setMembersOpen(false)}>Close</Button>}>
        {membersLoading ? (
          <Loader />
        ) : membersData ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>Total: {membersData.counts?.total ?? 0}</div>
              <div>Will send: {membersData.counts?.willSend ?? 0}</div>
              <div>No phone: {membersData.counts?.noPhone ?? 0}</div>
              <div>Opted out: {membersData.counts?.optedOut ?? 0}</div>
              <div>Duplicate phone: {membersData.counts?.duplicatePhone ?? 0}</div>
            </div>
            <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200">
              {(membersData.recipients || []).map((r: any, i: number) => (
                <div key={i} className="flex items-center justify-between px-3 py-2 text-sm border-b border-slate-100">
                  <span>{r.houseNo} · {r.name}</span>
                  <span className="text-xs text-slate-500">{r.phone || "No phone"} · {r.optedOut ? "opted out" : r.hasPhone ? "ok" : "no phone"}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}