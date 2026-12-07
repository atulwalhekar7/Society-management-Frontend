import { useNavigate } from "react-router-dom";
import { useSocietySlug } from "@/hooks/useSocietySlug";
import { Button } from "@/components/ui/Button";
import PanelLayout, { type NavItem } from "./PanelLayout";

interface AdminPanelProps {
  title: string;
  links: NavItem[];
}

export default function AdminPanel({ title, links }: AdminPanelProps) {
  const { slug, name, logo } = useSocietySlug();
  const navigate = useNavigate();

  return (
    <PanelLayout
      title={title}
      links={links}
      siteSlug={slug}
      siteName={name}
      siteLogo={logo}
      topBarAction={
        <Button leftIcon="plus" onClick={() => navigate("/admin/payments/new")}>
          Record Payment
        </Button>
      }
    />
  );
}