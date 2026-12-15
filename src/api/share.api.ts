import api from "./axios";

export interface ShareUpdateRow {
  house: { _id: string; houseNo: string };
  kind: "maintenance" | "share";
  period: string;
  amount: number;
  paid: number;
  balance: number;
  lateFee: number;
  status: "pending" | "partial" | "paid" | "no_due";
  receiptNo?: string;
  paidOn?: string;
  text: string;
  waLink: string;
  hasPhone: boolean;
  alreadySent: boolean;
  ownerName: string;
  phone: string;
}

export interface ShareSummary {
  total: number;
  sent: number;
  remaining: number;
  noPhone: number;
}

export interface ShareUpdatesResponse {
  success: boolean;
  updates: ShareUpdateRow[];
  total: number;
  page: number;
  pages: number;
  summary: ShareSummary;
}

export const getShareUpdates = async (params: {
  kind?: "maintenance" | "share";
  year?: number;
  month?: number;
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<ShareUpdatesResponse> => {
  const { data } = await api.get("/admin/share/updates", { params });
  return data;
};

export const markShareSent = async (
  items: Array<{ houseId: string; kind: "maintenance" | "share" | "content"; period: string }>
): Promise<{ success: boolean; message: string }> => {
  const { data } = await api.post("/admin/share/mark-sent", { items });
  return data;
};

export const getShareContent = async (
  type: "news" | "event" | "meeting" | "notice" | "complaint",
  id: string
): Promise<{ success: boolean; text: string }> => {
  const { data } = await api.get(`/admin/share/content/${type}/${id}`);
  return data;
};