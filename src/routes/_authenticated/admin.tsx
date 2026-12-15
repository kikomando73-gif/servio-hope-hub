import { createFileRoute, Link, Outlet, useNavigate, useLocation } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { FileText, FolderKanban, HandHeart, Images, Inbox, LayoutDashboard, LogOut, Megaphone, Menu, Newspaper, Settings, ExternalLink, ShieldAlert, Users, BookOpen, LifeBuoy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULT_LOGO } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useRoles } from "@/lib/roles";
import { canManage, ROLE_LABELS } from "@/lib/admin-permissions";
import { MfaChallenge } from "@/components/admin/MfaSecurity";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Servio Hope Foundation" },
      { name: "description", content: "Manage the Servio Hope Foundation website." },
      { property: "og:title", content: "Admin — Servio Hope Foundation" },
      { property: "og:description", content: "Website management." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

const LINKS = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, area: "overview", exact: true },
  { to: "/admin/content", label: "Website Content", icon: FileText, area: "content" },
  { to: "/admin/homepage", label: "Homepage Builder", icon: LayoutDashboard, area: "content" },
  { to: "/admin/about", label: "About Us", icon: BookOpen, area: "content" },
  { to: "/admin/programs", label: "Programmes", icon: FileText, area: "programmes" },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban, area: "programmes" },
  { to: "/admin/donations", label: "Donations", icon: HandHeart, area: "finance" },
  { to: "/admin/campaigns", label: "Fundraising Campaigns", icon: Megaphone, area: "campaigns" },
  { to: "/admin/volunteers", label: "Volunteers", icon: HandHeart, area: "volunteers" },
  { to: "/admin/assistance", label: "Assistance Requests", icon: LifeBuoy, area: "cases" },
  { to: "/admin/events", label: "Events", icon: BookOpen, area: "programmes" },
  { to: "/admin/posts", label: "News & Stories", icon: Newspaper, area: "content" },
  { to: "/admin/media", label: "Media Library", icon: Images, area: "content" },
  { to: "/admin/team", label: "Team & Leadership", icon: Users, area: "content" },
  { to: "/admin/partners", label: "Partners", icon: Users, area: "content" },
  { to: "/admin/impact", label: "Impact Statistics", icon: LayoutDashboard, area: "impact" },
  { to: "/admin/reports", label: "Reports & Publications", icon: FileText, area: "content" },
  { to: "/admin/messages", label: "Contact Messages", icon: Inbox, area: "content" },
  { to: "/admin/subscribers", label: "Newsletter Subscribers", icon: Users, area: "content" },
  { to: "/admin/navigation", label: "Website Navigation", icon: Menu, area: "site" },
  { to: "/admin/footer", label: "Footer Management", icon: Menu, area: "site" },
  { to: "/admin/seo", label: "SEO Management", icon: FileText, area: "seo" },
  { to: "/admin/users", label: "Users & Roles", icon: Users, area: "site" },
  { to: "/admin/notifications", label: "Notifications", icon: Inbox, area: "overview" },
  { to: "/admin/audit", label: "Audit Logs", icon: ShieldAlert, area: "site" },
  { to: "/admin/settings", label: "Website Settings", icon: Settings, area: "site" },
  { to: "/admin/security", label: "Account Security", icon: ShieldAlert, area: "overview" },
] as const;
function allowed(roles: string[], area: string) {
  return area === "overview" ? !!roles.length : area === "seo" ? canManage(roles,"content") || canManage(roles,"programmes") : canManage(roles, area);
}

function AdminLayout() {
  const roles = useRoles();
  const location = useLocation();
  const qc = useQueryClient();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    nav({ to: "/auth", replace: true });
  }

  if (roles.isLoading)
    return <div className="flex min-h-screen items-center justify-center"><Skeleton className="h-10 w-48" /></div>;

  if (roles.data?.mfaRequired) return <MfaChallenge />;
  const isStaff = !!roles.data?.roles.length;
  if (!isStaff)
    return (
      <div className="flex min-h-screen items-center justify-center bg-soft p-6">
        <div className="max-w-md rounded-3xl bg-card p-8 text-center shadow-soft">
          <ShieldAlert className="mx-auto h-10 w-10 text-gold" />
          <h1 className="mt-4 text-xl font-bold text-navy">Awaiting access</h1>
          <p className="mt-2 text-sm text-muted-foreground">You're signed in as {roles.data?.email}, but this account hasn't been given dashboard access yet. Please ask an administrator.</p>
          <Button className="mt-6" variant="outline" onClick={signOut}>Sign out</Button>
        </div>
      </div>
    );

  const active = LINKS.find(l => l.to === location.pathname.replace(/\/$/, ""));
  const permitted = active && allowed(roles.data?.roles ?? [], active.area);
  const nav_ = (
    <nav className="flex flex-col gap-1" aria-label="Admin">
      {LINKS.filter(l=>allowed(roles.data?.roles ?? [],l.area)).map((l) => (
        <Link key={l.to} to={l.to} activeOptions={{ exact: "exact" in l }} onClick={() => setOpen(false)}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground" }}>
          <l.icon className="h-4 w-4" /> {l.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-soft lg:grid lg:grid-cols-[260px_1fr]">
      <aside className={cn("fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col overflow-y-auto bg-sidebar p-5 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
        <div className="mb-5 flex shrink-0 items-center gap-3">
          <span className="rounded-xl bg-background p-1.5"><img src={DEFAULT_LOGO} alt="" className="h-10 w-10 object-contain" /></span>
          <div className="leading-tight"><p className="font-display font-bold text-sidebar-foreground">SHF Admin</p><p className="text-xs text-sidebar-primary">{roles.data?.roles.map(r=>ROLE_LABELS[r]??r).join(" · ")}</p></div>
        </div>
        {nav_}
        <div className="mt-5 shrink-0 space-y-2 border-t border-sidebar-border pt-4">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 px-3 text-sm text-sidebar-foreground/70 hover:text-sidebar-primary"><ExternalLink className="h-4 w-4" /> View website</a>
          <p className="truncate px-3 text-xs text-sidebar-foreground/50">{roles.data?.email}</p>
          <button onClick={signOut} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent"><LogOut className="h-4 w-4" /> Sign out</button>
        </div>
      </aside>
      {open && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-14 items-center border-b bg-background px-4 lg:hidden">
          <button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-soft"><Menu /></button>
          <span className="ml-2 font-bold text-navy">SHF Admin</span>
        </header>
        <main className="mx-auto max-w-6xl p-5 md:p-10"><>{permitted ? <Outlet /> : <div className="rounded-2xl border bg-card p-8"><ShieldAlert className="text-gold"/><h1 className="mt-4 text-2xl font-bold text-navy">Access restricted</h1><p className="mt-3 text-muted-foreground">Your approved staff roles do not include this module.</p><Button asChild className="mt-5"><Link to="/admin">Go to overview</Link></Button></div>}</></main>
      </div>
    </div>
  );
}
