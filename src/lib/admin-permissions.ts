export const ROLE_LABELS: Record<string, string> = {
  admin: "Super Admin", editor: "Content Manager (legacy)", content_manager: "Content Manager",
  programme_manager: "Programme Manager", finance_officer: "Finance Officer",
  volunteer_coordinator: "Volunteer Coordinator", case_officer: "Case Officer",
};
export const AREA_ROLES: Record<string, string[]> = {
  content: ["editor", "content_manager"], programmes: ["programme_manager"], impact: ["programme_manager"],
  finance: ["finance_officer"], campaigns: ["programme_manager", "finance_officer", "content_manager", "editor"],
  project_finance: ["finance_officer", "programme_manager"], volunteers: ["volunteer_coordinator"], cases: ["case_officer"],
};
export function canManage(roles: readonly string[], area: string) {
  return roles.includes("admin") || roles.some(r => (AREA_ROLES[area] ?? []).includes(r));
}
export function validNavigationUrl(href: string, external: boolean) {
  if (/\s|[<>"'\\]/.test(href)) return false;
  if (!external) return /^\/(?:[^/\s][^\s]*)?$/.test(href);
  return /^(https?:\/\/|mailto:|tel:)[^\s]+$/.test(href);
}
export function csvText(rows: unknown[][]) {
  return rows.map(row => row.map(cell => {
    let s = String(cell ?? "");
    if (/^[=+@\-\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }).join(",")).join("\r\n");
}
export function exportCsv(name: string, rows: unknown[][]) {
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csvText(rows)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
