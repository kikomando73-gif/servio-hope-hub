import { createFileRoute } from "@tanstack/react-router";
import { MfaSecurity } from "@/components/admin/MfaSecurity";
import { adminHead } from "@/lib/admin-dashboard";
export const Route=createFileRoute("/_authenticated/admin/security")({head:()=>adminHead("Account security"),component:()=> <div><h1 className="mb-6 text-3xl font-bold text-navy">Account security</h1><MfaSecurity/></div>});
