import { useState, useEffect, type ReactNode } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useSocietySlug } from "@/hooks/useSocietySlug";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/icons";
import Badge from "@/components/common/Badge";
import ScrollToTop from "@/components/common/ScrollToTop";

interface NavItem {
  to: string;
  label: string;
  icon?: IconName;
  end?: boolean;
  section?: string;
  group?: string;
  disabled?: boolean;
  soon?: boolean;
}

interface PanelLayoutProps {
  title: string;
  links: NavItem[];
  siteSlug?: string | null;
  siteName?: string | null;
  siteLogo?: string | null;
  subtitle?: string;
  topBarAction?: ReactNode;
}

const sidebarGroups: Record<string, { label: string; icon: IconName }> = {
  Overview: { label: "Overview", icon: "home" },
  Society: { label: "Society", icon: "building" },
  Finance: { label: "Finance", icon: "wallet" },
  Communication: { label: "Communication", icon: "megaphone" },
  Website: { label: "Website", icon: "globe" },
  Settings: { label: "Settings", icon: "settings" },
  SuperAdmin: { label: "Super Admin", icon: "shield" },
};

export default function PanelLayout({
  title,
  links,
  siteSlug,
  siteName,
  siteLogo,
  subtitle = "Society Admin",
  topBarAction,
}: PanelLayoutProps) {
  const { user, logout } = useAuth();
  const { loading: slugLoading, error: slugError, retry: retrySlug } = useSocietySlug();
  const navigate = useNavigate();
  const location = useLocation();
  const bestMatch = links
    .filter((l) => !l.disabled)
    .map((l) => l.to)
    .filter((to) => location.pathname === to || location.pathname.startsWith(to + "/"))
    .sort((a, b) => b.length - a.length)[0];
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleViewWebsite = () => {
    if (siteSlug) {
      window.open(`/s/${siteSlug}`, "_blank", "noopener,noreferrer");
    }
  };

  const handleSidebarToggle = () => {
    if (window.innerWidth < 1024) {
      setMobileSidebarOpen(!mobileSidebarOpen);
    } else {
      setSidebarCollapsed(!sidebarCollapsed);
    }
  };

  // Close mobile sidebar on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);

  const normalizeSection = (section: string) => (section === "Communication" ? "Community" : section);

  const sectionOrder = ["Society", "Finance", "Community", "Website", "Settings"];

  // Group links by section (Dashboard is rendered standalone, so skip "Overview")
  const groupedLinks: Record<string, NavItem[]> = {};
  links.forEach((link) => {
    const section = normalizeSection(link.section || "Overview");
    if (section === "Overview") return;
    if (!groupedLinks[section]) groupedLinks[section] = [];
    groupedLinks[section].push(link);
  });

  const activeSection = links.find(
    (l) => bestMatch === l.to || bestMatch.startsWith(l.to + "/")
  )?.section;
  const normalizedActiveSection = activeSection ? normalizeSection(activeSection) : null;

  // Auto-open the group containing the current page (also after refresh)
  useEffect(() => {
    setOpenGroupId(normalizedActiveSection);
  }, [normalizedActiveSection]);

  const getSectionItems = (section: string) => {
    const items = groupedLinks[section] ?? [];
    const q = searchQuery.toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || i.to.toLowerCase().includes(q)
    );
  };

  const handleItemClick = () => {
    if (window.innerWidth < 1024) {
      setMobileSidebarOpen(false);
    }
  };

  const renderItem = (item: NavItem, indent = false) => {
    const isExactActive = location.pathname === item.to;
    const active = item.to === bestMatch;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        onClick={handleItemClick}
        className={`
            flex items-center gap-3 rounded min-h-[40px] text-sm font-medium transition-colors
            ${indent ? "pl-9 border-l-2 border-[#2a4663]" : "pl-3"}
            ${active
              ? "bg-sidebar-active text-sidebar-active-text"
              : "text-sidebar-text hover:bg-[#1b3a5a] hover:text-sidebar-name"}
            ${item.disabled ? "opacity-50 cursor-not-allowed pointer-events-none" : ""}
          `}
        aria-current={isExactActive ? "page" : undefined}
        aria-disabled={item.disabled}
      >
        <Icon
          name={(item.icon || "file") as IconName}
          size={18}
          className={`flex-shrink-0 ${active ? "text-sidebar-active-text" : "text-sidebar-text"}`}
        />
        {!sidebarCollapsed && (
          <>
            <span className="truncate">{item.label}</span>
            {item.soon && <Badge variant="amber">Soon</Badge>}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <div className="flex min-h-screen bg-page-bg">
      <ScrollToTop />
      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static z-50 flex flex-col h-screen lg:h-auto
          bg-sidebar border-r border-white/10 transition-all duration-200
          ${sidebarCollapsed ? "w-16" : "w-64"} ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Sidebar header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4 lg:px-5">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-3 min-w-0">
              {siteLogo ? (
                <img src={siteLogo} alt="" className="h-8 w-auto rounded" />
              ) : (
                <div className="h-8 w-8 rounded bg-sidebar-text flex items-center justify-center">
                  <Icon name="building" size={20} className="text-sidebar" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate font-semibold text-sidebar-name text-sm">{siteName || title}</p>
                <p className="truncate text-xs text-sidebar-text">{subtitle}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleSidebarToggle}
            className="flex h-9 w-9 items-center justify-center rounded text-sidebar-text hover:bg-white/10 transition-colors lg:hidden"
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!sidebarCollapsed}
          >
            <Icon name={sidebarCollapsed ? "chevronRight" : "chevronLeft"} size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Main navigation">
          <div className="mb-3">
            <input
              type="search"
              placeholder="Search menu"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-sm bg-white/5 border border-white/10 px-3 py-2 text-xs text-sidebar-text placeholder:text-sidebar-text/60 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f59e0b]"
            />
          </div>

          {/* Dashboard (standalone link) */}
          <NavLink
            to="/admin"
            end
            onClick={handleItemClick}
            className={`
              flex items-center gap-3 rounded min-h-[40px] px-3 text-sm font-medium transition-colors
              ${bestMatch === "/admin"
                ? "bg-sidebar-active text-sidebar-active-text"
                : "text-sidebar-text hover:bg-[#1b3a5a] hover:text-sidebar-name"}
            `}
            aria-current={location.pathname === "/admin" ? "page" : undefined}
          >
            <Icon name="home" size={18} className={`flex-shrink-0 ${bestMatch === "/admin" ? "text-sidebar-active-text" : "text-sidebar-text"}`} />
            {!sidebarCollapsed && <span className="truncate">Dashboard</span>}
          </NavLink>

          {sectionOrder
            .filter((section) => {
              const items = getSectionItems(section);
              return searchQuery ? items.length > 0 : groupedLinks[section]?.length;
            })
            .map((section) => {
              const items = getSectionItems(section);
              const group = sidebarGroups[section];
              const isOpen = !!(openGroupId === section || (searchQuery && items.length > 0));
              return (
                <div key={section} className={sidebarCollapsed ? "hidden" : "block"}>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenGroupId(openGroupId === section ? null : section)
                    }
                    aria-expanded={isOpen}
                    className={`
                      flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-sidebar-text
                      hover:text-sidebar-name transition-colors
                      focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#f59e0b] focus-visible:ring-offset-0
                    `}
                  >
                    <Icon
                      name={isOpen ? "chevronDown" : "chevronRight"}
                      size={14}
                      className={`flex-shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    />
                    <span className="truncate">{group?.label || section}</span>
                  </button>
                  {isOpen && (
                    <div className="space-y-0.5">
                      {items.map((item) => renderItem(item, true))}
                    </div>
                  )}
                </div>
              );
            })}
        </nav>

        {/* Sidebar footer - View Website */}
        <div className="border-t border-border p-3">
          {user?.role === "admin" && (
            <button
              onClick={siteSlug ? handleViewWebsite : retrySlug}
              disabled={slugLoading && !siteSlug}
              className={`
                flex items-center gap-3 w-full px-3 py-2.5 rounded text-sm font-medium
                text-sidebar-text hover:bg-white/10 hover:text-sidebar-name transition-colors
                disabled:opacity-60
                ${sidebarCollapsed ? "justify-center" : ""}
              `}
              title={sidebarCollapsed ? "View Website" : ""}
            >
              {slugLoading && !siteSlug ? (
                <Icon name="refresh" size={18} className="animate-spin" />
              ) : (
                <Icon name="externalLink" size={18} />
              )}
              {!sidebarCollapsed && <span className="truncate">View Website</span>}
            </button>
          )}
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:ml-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 bg-surface border-b border-border px-4 py-3 lg:px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={handleSidebarToggle}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded text-sidebar-text hover:bg-black/5 transition-colors"
              aria-label="Open menu"
            >
              <Icon name="menu" size={22} />
            </button>
            <h1 className="text-lg font-semibold text-heading hidden sm:block">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {topBarAction}
            {user?.role === "admin" && (
              <button
                onClick={siteSlug ? handleViewWebsite : retrySlug}
                disabled={slugLoading && !siteSlug}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded bg-primary text-primary-text shadow-sm hover:bg-primary-hover disabled:opacity-60"
                title={slugError && !siteSlug ? "Retry loading website link" : "View Website"}
              >
                {slugLoading && !siteSlug ? (
                  <Icon name="refresh" size={16} className="animate-spin" />
                ) : (
                  <Icon name="externalLink" size={16} />
                )}
                View Website
              </button>
            )}

            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded bg-surface border border-border">
              <span className="text-sm text-heading">{user?.name}</span>
              <Badge variant={user?.role === "superadmin" ? "indigo" : "blue"}>{user?.role}</Badge>
            </div>

            <Button
              variant="ghost"
              size="sm"
              leftIcon="logout"
              onClick={handleLogout}
              className="hidden sm:flex"
            >
              Logout
            </Button>

            <Button
              variant="ghost"
              size="sm"
              leftIcon="logout"
              onClick={handleLogout}
              className="sm:hidden"
              aria-label="Logout"
            />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// Export the Icons type for use in other files
export type { NavItem };
