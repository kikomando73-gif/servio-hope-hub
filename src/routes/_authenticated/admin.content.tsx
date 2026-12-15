import { createFileRoute } from "@tanstack/react-router";
import { PagesManager } from "@/components/admin/PagesManager";
import { adminHead } from "@/lib/admin-dashboard";
export const Route=createFileRoute("/_authenticated/admin/content")({validateSearch:(s:Record<string,unknown>):{slug?:string}=>typeof s["slug"]==="string"?{slug:s["slug"]}:{},head:()=>adminHead("Website Content"),component:Content});
function Content(){const {slug}=Route.useSearch();return <PagesManager {...(slug?{slug}:{})}/>;}
