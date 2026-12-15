import { createFileRoute } from "@tanstack/react-router";
import { SubscribersManager } from "@/components/admin/ModuleManagers";
import { adminHead } from "@/lib/admin-dashboard";
export const Route=createFileRoute("/_authenticated/admin/subscribers")({head:()=>adminHead("Newsletter Subscribers"),component:()=> <SubscribersManager/>});
