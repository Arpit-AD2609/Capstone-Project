import { describe, it, expect } from "vitest";
import { createSkillSchema, updateStudentProfileSchema, createProjectSchema } from "../index";

describe("createSkillSchema", () => {
  it("rejects an unknown skill category", () => {
    const result = createSkillSchema.safeParse({ name: "Python", category: "NOT_REAL" });
    expect(result.success).toBe(false);
  });

  it("accepts a valid skill and defaults proficiency to BEGINNER", () => {
    const result = createSkillSchema.safeParse({ name: "Python", category: "LANGUAGE" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.proficiency).toBe("BEGINNER");
  });
});

describe("updateStudentProfileSchema", () => {
  it("rejects a graduation year outside a sane range", () => {
    const result = updateStudentProfileSchema.safeParse({ graduationYear: 1800 });
    expect(result.success).toBe(false);
  });

  it("rejects a malformed photo URL", () => {
    const result = updateStudentProfileSchema.safeParse({ photoUrl: "not-a-url" });
    expect(result.success).toBe(false);
  });

  it("accepts a well-formed partial update", () => {
    const result = updateStudentProfileSchema.safeParse({ branch: "CSBS", graduationYear: 2027 });
    expect(result.success).toBe(true);
  });
});

describe("createProjectSchema", () => {
  it("defaults technologies to an empty array when omitted", () => {
    const result = createProjectSchema.safeParse({ name: "Placivo" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.technologies).toEqual([]);
  });

  it("rejects an invalid githubUrl", () => {
    const result = createProjectSchema.safeParse({ name: "Placivo", githubUrl: "github.com/no-protocol" });
    expect(result.success).toBe(false);
  });
});
