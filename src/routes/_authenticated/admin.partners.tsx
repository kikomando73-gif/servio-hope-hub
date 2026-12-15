import { createFileRoute } from "@tanstack/react-router";
import { PartnersManager } from "@/components/admin/ModuleManagers";
import { adminHead } from "@/lib/admin-dashboard";
export const Route=createFileRoute("/_authenticated/admin/partners")({head:()=>adminHead("Partners"),component:()=> <PartnersManager/>});
