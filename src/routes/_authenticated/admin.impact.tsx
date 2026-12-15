import { createFileRoute } from "@tanstack/react-router";
import { ImpactManager } from "@/components/admin/ModuleManagers";
import { adminHead } from "@/lib/admin-dashboard";
export const Route=createFileRoute("/_authenticated/admin/impact")({head:()=>adminHead("Impact Statistics"),component:()=> <ImpactManager/>});
