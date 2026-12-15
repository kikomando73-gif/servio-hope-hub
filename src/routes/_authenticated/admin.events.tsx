import { createFileRoute } from "@tanstack/react-router";
import { EventsManager } from "@/components/admin/ModuleManagers";
import { adminHead } from "@/lib/admin-dashboard";
export const Route=createFileRoute("/_authenticated/admin/events")({head:()=>adminHead("Events"),component:()=> <EventsManager/>});
