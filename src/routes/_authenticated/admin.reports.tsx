import { createFileRoute } from "@tanstack/react-router";
import { ReportsManager } from "@/components/admin/ModuleManagers";
import { adminHead } from "@/lib/admin-dashboard";
export const Route=createFileRoute("/_authenticated/admin/reports")({head:()=>adminHead("Reports & Publications"),component:()=> <ReportsManager/>});
