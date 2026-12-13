import { describe, it, expect } from "vitest";
import { canManage, validNavigationUrl, csvText } from "@/lib/admin-permissions";
import { parsePage, validatePage, newSection } from "@/lib/page-builder";
describe("least privilege staff roles", () => {
  it.each(["content", "programmes", "impact", "finance", "campaigns", "volunteers", "cases", "site"])("Super Admin controls %s", area => expect(canManage(["admin"], area)).toBe(true));
  it("Content Manager manages public content, not cases or finance", () => { expect(canManage(["content_manager"], "content")).toBe(true); expect(canManage(["content_manager"], "finance")).toBe(false); expect(canManage(["content_manager"], "cases")).toBe(false); });
  it("Programme Manager controls programmes and approved impact only", () => { expect(canManage(["programme_manager"], "programmes")).toBe(true); expect(canManage(["programme_manager"], "impact")).toBe(true); expect(canManage(["programme_manager"], "site")).toBe(false); });
  it("Finance Officer cannot read cases", () => { expect(canManage(["finance_officer"], "finance")).toBe(true); expect(canManage(["finance_officer"], "cases")).toBe(false); });
  it("Volunteer Coordinator controls volunteers, not content", () => { expect(canManage(["volunteer_coordinator"], "volunteers")).toBe(true); expect(canManage(["volunteer_coordinator"], "content")).toBe(false); });
  it("Case Officer controls cases, not donations", () => { expect(canManage(["case_officer"], "cases")).toBe(true); expect(canManage(["case_officer"], "finance")).toBe(false); });
  it("multiple roles combine approved permissions", () => { expect(canManage(["case_officer", "finance_officer"], "cases")).toBe(true); expect(canManage([], "content")).toBe(false); });
});
describe("safe configurable navigation", () => {
  it("accepts internal links and HTTPS", () => { expect(validNavigationUrl("/about", false)).toBe(true); expect(validNavigationUrl("https://example.org/path", true)).toBe(true); });
  it.each(["javascript:alert(1)", "data:text/html,bad", "//evil.com", "/\\evil.com", "https://bad.com\n"])("rejects unsafe %s", url => { expect(validNavigationUrl(url, false)).toBe(false); expect(validNavigationUrl(url, true)).toBe(false); });
});
it("validates page buttons before publishing", () => { const s = newSection("text"); s.button_url = "javascript:alert(1)"; expect(() => validatePage({ sections: [s] })).toThrow(); });
it("empty page is structured", () => expect(parsePage(null)).toEqual({ sections: [] }));
it("CSV prevents spreadsheet formula execution", () => expect(csvText([["=1+1"]])).toContain("'=1+1"));
