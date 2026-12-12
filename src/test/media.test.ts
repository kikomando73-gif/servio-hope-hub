import { describe, expect, it } from "vitest";
import { consentAllowsPublishing, mediaDraftSchema, moveMedia } from "@/lib/media";

describe("media consent", () => {
  it("blocks every item whose consent is still pending", () => {
    expect(consentAllowsPublishing({ consent_status: "consent_pending", sensitive_subjects: false })).toBe(false);
  });

  it("requires confirmed consent for children and vulnerable beneficiaries", () => {
    expect(consentAllowsPublishing({ consent_status: "no_people", sensitive_subjects: true })).toBe(false);
    expect(consentAllowsPublishing({ consent_status: "consent_confirmed", sensitive_subjects: true })).toBe(true);
  });

  it("refuses to publish sensitive media without confirmed consent", () => {
    const result = mediaDraftSchema.safeParse({
      kind: "photo", title: "Classroom", caption: "", alt_text: "Learners in a classroom", category: "Projects",
      album_id: null, project_id: null, event_id: null, sort_order: 0, featured: false, published: true,
      consent_status: "no_people", sensitive_subjects: true,
    });
    expect(result.success).toBe(false);
  });
});

describe("media ordering", () => {
  it("moves one item down and normalizes both display positions", () => {
    const result = moveMedia([
      { id: "first", sort_order: 10 },
      { id: "second", sort_order: 20 },
    ], "first", 1);
    expect(result.map((item) => [item.id, item.sort_order])).toEqual([["second", 0], ["first", 1]]);
  });
});
