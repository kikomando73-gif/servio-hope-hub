import { createFileRoute, Outlet } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { settingsQuery } from "@/lib/site";
import { useQuery } from "@tanstack/react-query";
import { type CSSProperties } from "react";

export const Route = createFileRoute("/_site")({
  loader: ({context})=>context.queryClient.ensureQueryData(settingsQuery),
  head: ({loaderData:s})=>({meta:[...(s?.seo_title?[{title:s.seo_title}]:[]),...(s?.seo_description?[{name:"description",content:s.seo_description}]:[])],links:s?.favicon_url?[{rel:"icon",href:s.favicon_url}]:[]}),
  errorComponent: ()=> <div className="p-10">Website information is temporarily unavailable.</div>,
  notFoundComponent: ()=> <div className="p-10">Page not found.</div>,
  component: SiteLayout,
});

function SiteLayout() {
  const {data:s}=useQuery(settingsQuery);
  const colors = { ...(s?.primary_color?{"--navy":s.primary_color,"--primary":s.primary_color}:{}), ...(s?.accent_color?{"--gold":s.accent_color}:{} ) } as CSSProperties;
  if(s?.maintenance_mode) return <div className="flex min-h-screen items-center justify-center bg-soft p-6"><div className="max-w-xl rounded-3xl border bg-card p-10 text-center"><h1 className="text-3xl font-bold text-navy">{s.org_name}</h1><p className="mt-5 text-muted-foreground">{s.maintenance_message || "Our website is temporarily undergoing maintenance. Please visit again soon."}</p></div></div>;
  return (
    <div className="flex min-h-screen flex-col" style={colors}>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
