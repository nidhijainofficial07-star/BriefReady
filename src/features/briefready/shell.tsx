import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  Bell,
  ChevronDown,
  ChevronsLeft,
  CircleHelp,
  FileCheck2,
  FileText,
  LayoutDashboard,
  Menu,
  Plus,
  Settings,
  Sparkles,
  X,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBriefStore } from "./store";
const navigation = [
  { label: "Dashboard", to: "/dashboard" as const, icon: LayoutDashboard },
  { label: "New Analysis", to: "/new-analysis" as const, icon: Plus },
  { label: "My Briefs", to: "/briefs" as const, icon: FileText },
  { label: "How It Works", to: "/how-it-works" as const, icon: CircleHelp },
  { label: "Settings", to: "/settings" as const, icon: Settings },
];
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobile, setMobile] = useState(false),
    [collapsed, setCollapsed] = useState(false),
    [notifications, setNotifications] = useState(false);
  const { profile, storageError, logout, isAuthenticated } = useBriefStore();
const navigate = useNavigate();
  const title =
    navigation.find((n) => n.to === pathname)?.label ??
    (pathname === "/analysis" ? "Analysis Results" : "Project Brief");
  const initials = profile.name
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2);
  return (
    <div className={`flex min-h-screen w-full ${profile.compact ? "compact" : ""}`}>
      {mobile && (
        <div
          className="fixed inset-0 z-40 bg-foreground/20 md:hidden"
          onClick={() => setMobile(false)}
        />
      )}
      <aside
        className={`app-sidebar ${!mobile ? "mobile-hidden" : ""} ${collapsed ? "collapsed" : ""}`}
      >
<Link
  to="/dashboard"
  className="mb-10 flex items-center gap-10 px-3"
          onClick={() => setMobile(false)}
        >
          <span className="flex items-center gap-2.5">
            <span className="brand-icon">
              <FileCheck2 size={22} />
            </span>
            <span className="brand-name font-display text-xl font-extrabold">
              BriefReady<span className="text-primary">.</span>
            </span>
          </span>
        </Link>
        <nav aria-label="Main navigation">
          {navigation.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              title={n.label}
              onClick={() => setMobile(false)}
              className={`nav-item ${pathname === n.to || (n.to === "/new-analysis" && pathname === "/analysis") ? "active" : ""}`}
            >
              <n.icon />
              <span className="nav-label">{n.label}</span>
            </Link>
          ))}
        </nav>
        <div className="mt-auto">
          <div className="sidebar-tip mb-6 rounded-lg bg-secondary/60 p-4">
            <Sparkles className="mb-2 text-primary" size={20} />
            <p className="text-xs font-semibold">A little clarity goes a long way.</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Better questions. Clearer scope.
              <br />
              Confident project kickoffs.
            </p>
          </div>
          <Button
            asChild
            variant="ghost"
            className="mb-5 w-full justify-start text-muted-foreground"
          >
            <Link to="/help-support" onClick={() => setMobile(false)}>
              <CircleHelp />
              <span className="nav-label">Help & support</span>
            </Link>
          </Button>
          <div className="flex items-center gap-3 border-t pt-5">
            <Link
              to="/settings"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-primary"
              aria-label="Profile settings"
            >
              {initials}
            </Link>
            <div className="sidebar-bottom-copy min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">{profile.name}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Personal workspace</p>
            </div>
            <Button
              className="hidden md:inline-flex"
              size="icon"
              variant="ghost"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed(!collapsed)}
            >
              <ChevronsLeft className={collapsed ? "rotate-180" : ""} />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="md:hidden"
              aria-label="Close navigation"
              onClick={() => setMobile(false)}
            >
              <X />
            </Button>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="app-header flex h-[78px] items-center justify-between border-b bg-card px-6 md:px-[42px]">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </Button>
            <h2 className="text-base font-semibold">{title}</h2>
            <span className="hidden rounded-full border bg-background px-2.5 py-1 text-[10px] text-muted-foreground sm:block">
              Personal workspace
            </span>
          </div>
          <div className="relative flex items-center gap-5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              title="Notifications"
              onClick={() => setNotifications(!notifications)}
            >
              <Bell />
            </Button>
            {notifications && (
              <div className="panel absolute right-0 top-12 z-30 w-64 p-5">
                <h3 className="font-semibold">You're all caught up</h3>
                <p className="mt-2 text-xs text-muted-foreground">
                  Your demo workspace is ready for your next project.
                </p>
              </div>
            )}
            <div className="h-6 border-l" />
            <div className="flex items-center gap-2">
  <Button asChild variant="ghost" className="px-0">
    <Link to="/settings" aria-label="Account settings">
      <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-xs text-primary">
        {initials}
      </span>
      <ChevronDown size={14} />
    </Link>
  </Button>

  {isAuthenticated ? (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        logout();
      navigate({ to: "/" });
      }}
    >
      <LogOut size={16} />
      <span className="hidden sm:inline">Logout</span>
    </Button>
  ) : (
    <Button asChild variant="outline" size="sm">
      <Link to="/login">Sign in</Link>
    </Button>
  )}
</div>
          </div>
        </header>
        {storageError && (
          <div role="alert" className="bg-warning-soft px-6 py-3 text-warning">
            Browser storage is unavailable. Changes will only last for this visit.
          </div>
        )}
        <main className="page-content fade-in" key={pathname}>
          {children}
        </main>
      </div>
    </div>
  );
}
