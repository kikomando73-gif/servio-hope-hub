import { createFileRoute } from "@tanstack/react-router";
import { FooterManager } from "@/components/admin/ModuleManagers";
import { adminHead } from "@/lib/admin-dashboard";
export const Route=createFileRoute("/_authenticated/admin/footer")({head:()=>adminHead("Footer Management"),component:()=> <FooterManager/>});
