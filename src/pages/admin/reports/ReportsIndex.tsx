import { useSearchParams } from "react-router-dom";
import { Tabs } from "@/components/ui/Tabs";
import type { IconName } from "@/components/ui/icons";
import IncomeExpense from "./IncomeExpense";
import Defaulters from "./Defaulters";
import CollectionReport from "./CollectionReport";
import PendingReport from "./PendingReport";
import TopPayers from "./TopPayers";

const TABS: { id: string; label: string; icon: IconName }[] = [
  { id: "income-expense", label: "Income & Expense", icon: "pieChart" },
  { id: "defaulters", label: "Defaulters", icon: "alert" },
  { id: "collection", label: "Collection", icon: "wallet" },
  { id: "pending", label: "Pending", icon: "clock" },
  { id: "top-payers", label: "Top Payers", icon: "trendingUp" },
];

export default function ReportsIndex() {
  const [params, setParams] = useSearchParams();
  const rawTab = params.get("tab");
  const tab = TABS.some((t) => t.id === rawTab) ? (rawTab as string) : "income-expense";

  const setTab = (t: string) => {
    const next = new URLSearchParams(params);
    next.set("tab", t);
    setParams(next);
  };

  return (
    <div>
      <Tabs tabs={TABS} activeTab={tab} onChange={setTab} />
      <div className="mt-2">
        {tab === "income-expense" && <IncomeExpense />}
        {tab === "defaulters" && <Defaulters />}
        {tab === "collection" && <CollectionReport />}
        {tab === "pending" && <PendingReport />}
        {tab === "top-payers" && <TopPayers />}
      </div>
    </div>
  );
}