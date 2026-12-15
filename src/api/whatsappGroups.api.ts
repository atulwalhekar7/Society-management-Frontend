import api from "./axios";

export interface SavedGroup {
  _id: string;
  name: string;
  type: "residents" | "committee" | "wing" | "other";
  inviteLink?: string;
  notes?: string;
  isActive?: boolean;
}

export interface AudienceGroup {
  _id: string;
  name: string;
  description?: string;
  mode: "rule" | "manual";
  rule?: any;
  houseIds?: string[];
  memberCount?: number;
}

export interface AudienceRecipient {
  houseId: string;
  houseNo: string;
  recipientType: string;
  name: string;
  phone: string;
  hasPhone: boolean;
  optedOut: boolean;
}

export interface AudienceMembers {
  total: number;
  willSend: number;
  noPhone: number;
  optedOut: number;
  duplicatePhone: number;
}

export interface AudiencePreview {
  success: boolean;
  recipients: AudienceRecipient[];
  counts: AudienceMembers;
}

export const listSavedGroups = async (params?: { search?: string }) => {
  const { data } = await api.get("/admin/saved-groups", { params });
  return data as { success: boolean; groups: SavedGroup[]; total: number; page: number; pages: number };
};

export const createSavedGroup = async (body: Partial<SavedGroup>) => {
  const { data } = await api.post("/admin/saved-groups", body);
  return data as { success: boolean; group: SavedGroup };
};

export const updateSavedGroup = async (id: string, body: Partial<SavedGroup>) => {
  const { data } = await api.put(`/admin/saved-groups/${id}`, body);
  return data as { success: boolean; group: SavedGroup };
};

export const deleteSavedGroup = async (id: string) => {
  const { data } = await api.delete(`/admin/saved-groups/${id}`);
  return data as { success: boolean; message: string };
};

export const listAudienceGroups = async (params?: { search?: string; mode?: string }) => {
  const { data } = await api.get("/admin/audience-groups", { params });
  return data as { success: boolean; groups: AudienceGroup[]; total: number; page: number; pages: number };
};

export const createAudienceGroup = async (body: Partial<AudienceGroup>) => {
  const { data } = await api.post("/admin/audience-groups", body);
  return data as { success: boolean; group: AudienceGroup };
};

export const updateAudienceGroup = async (id: string, body: Partial<AudienceGroup>) => {
  const { data } = await api.put(`/admin/audience-groups/${id}`, body);
  return data as { success: boolean; group: AudienceGroup };
};

export const deleteAudienceGroup = async (id: string) => {
  const { data } = await api.delete(`/admin/audience-groups/${id}`);
  return data as { success: boolean; message: string };
};

export const getAudienceMembers = async (id: string) => {
  const { data } = await api.get(`/admin/audience-groups/${id}/members`);
  return data as { success: boolean; counts: AudienceMembers };
};

export const previewAudience = async (body: any) => {
  const { data } = await api.post("/admin/audience-groups/preview", body);
  return data as AudiencePreview;
};

export const customPreview = async (body: any) => {
  const { data } = await api.post("/admin/share/custom/custom/preview", body);
  return data as { success: boolean; samples: any[]; counts: any; totalRecipients: number };
};

export const customLinks = async (body: any) => {
  const { data } = await api.get("/admin/share/custom/custom/links", { params: body });
  return data as { success: boolean; links: any[] };
};

export const customSendAuto = async (body: any) => {
  const { data } = await api.post("/admin/share/custom/custom/send-auto", body);
  return data as { success: boolean; message: string };
};

export const getReadiness = async () => {
  try {
    const { data } = await api.get("/whatsapp/readiness-lite");
    return data as { cloudReady: boolean; reason?: string };
  } catch {
    return { cloudReady: false, reason: "WhatsApp cloud not configured" };
  }
};

export const getShareContent = async (type: string, id: string) => {
  const { data } = await api.get(`/admin/share/content/${type}/${id}`);
  return data as { success: boolean; text: string };
};