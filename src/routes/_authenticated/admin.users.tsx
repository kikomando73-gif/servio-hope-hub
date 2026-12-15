import { createFileRoute } from "@tanstack/react-router";
import { UsersRoles } from "@/components/admin/UsersRoles";
import { adminHead } from "@/lib/admin-dashboard";
export const Route=createFileRoute("/_authenticated/admin/users")({head:()=>adminHead("Users & Roles"),component:()=><UsersRoles/>});
