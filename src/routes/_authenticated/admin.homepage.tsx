import { createFileRoute } from "@tanstack/react-router";
import { PageBuilder } from "@/components/admin/PageBuilder";
import { adminHead } from "@/lib/admin-dashboard";
export const Route=createFileRoute("/_authenticated/admin/homepage")({head:()=>adminHead("Homepage Builder"),component:()=><PageBuilder slug="home"/>});
