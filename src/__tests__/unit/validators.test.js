import { validateProfile, validateJob, validateResumeFile, parseSkills } from "../../utils/validators.js";

/* UNIT TESTS: validators are plain functions, so we call them directly with
   different inputs and check the returned "errors" object. {} means valid. */

describe("validateProfile", () => {
  const valid = { name: "Priya Sharma", branch: "CSE", cgpa: "8.2", skills: ["React"] };

  test("accepts a complete, valid profile", () => {
    expect(validateProfile(valid)).toEqual({});
  });

  test("requires a name, and rejects very short or odd names", () => {
    expect(validateProfile({ ...valid, name: "   " }).name).toBe("Full name is required.");
    expect(validateProfile({ ...valid, name: "A" }).name).toBe("Name must be at least 2 characters.");
    expect(validateProfile({ ...valid, name: "R2D2" }).name).toMatch(/can only have letters/);
  });

  test("accepts names with accents, dots, hyphens and apostrophes", () => {
    expect(validateProfile({ ...valid, name: "José O'Neil-Smith Jr." })).toEqual({});
  });

  test("validates the branch length", () => {
    expect(validateProfile({ ...valid, branch: "" }).branch).toBe("Branch is required.");
    expect(validateProfile({ ...valid, branch: "C" }).branch).toMatch(/2-30 characters/);
  });

  test("validates CGPA: required, numeric and between 0 and 10", () => {
    expect(validateProfile({ ...valid, cgpa: "" }).cgpa).toBe("CGPA is required.");
    expect(validateProfile({ ...valid, cgpa: "abc" }).cgpa).toMatch(/must be a number/);
    expect(validateProfile({ ...valid, cgpa: "11" }).cgpa).toBe("CGPA must be between 0 and 10.");
    expect(validateProfile({ ...valid, cgpa: "-1" }).cgpa).toBe("CGPA must be between 0 and 10.");
    expect(validateProfile({ ...valid, cgpa: "10" })).toEqual({});
  });

  test("needs at least one skill", () => {
    expect(validateProfile({ ...valid, skills: [] }).skills).toBe("Pick at least one skill.");
  });

  test("reports every error at once for an empty form", () => {
    const errors = validateProfile({ name: "", branch: "", cgpa: "", skills: [] });
    expect(Object.keys(errors).sort()).toEqual(["branch", "cgpa", "name", "skills"]);
  });
});

describe("validateJob", () => {
  const valid = {
    title: "Frontend Developer", location: "Pune", ctc: "12", experience: "1",
    skills: "React, SQL", type: "Full-time", description: "", eligibility: "",
  };

  test("accepts a valid job (description and eligibility are optional)", () => {
    expect(validateJob(valid)).toEqual({});
  });

  test("validates the title length", () => {
    expect(validateJob({ ...valid, title: "" }).title).toBe("Job title is required.");
    expect(validateJob({ ...valid, title: "ab" }).title).toBe("Title must be at least 3 characters.");
    expect(validateJob({ ...valid, title: "x".repeat(61) }).title).toBe("Title can be at most 60 characters.");
  });

  test("validates the location length", () => {
    expect(validateJob({ ...valid, location: "" }).location).toBe("Location is required.");
    expect(validateJob({ ...valid, location: "x".repeat(41) }).location).toMatch(/2-40 characters/);
  });

  test("validates CTC", () => {
    expect(validateJob({ ...valid, ctc: "" }).ctc).toBe("CTC is required.");
    expect(validateJob({ ...valid, ctc: "0" }).ctc).toBe("CTC must be a number greater than 0.");
    expect(validateJob({ ...valid, ctc: "ten" }).ctc).toBe("CTC must be a number greater than 0.");
    expect(validateJob({ ...valid, ctc: "250" }).ctc).toBe("CTC looks too high (max 200 LPA).");
  });

  test("validates experience: a whole number from 0 to 20", () => {
    expect(validateJob({ ...valid, experience: "" }).experience).toBe("Enter 0 for freshers.");
    expect(validateJob({ ...valid, experience: "1.5" }).experience).toBe("Whole number from 0 to 20.");
    expect(validateJob({ ...valid, experience: "21" }).experience).toBe("Whole number from 0 to 20.");
    expect(validateJob({ ...valid, experience: "0" })).toEqual({});
  });

  test("limits the number and length of skills", () => {
    const eleven = Array.from({ length: 11 }, (_, i) => `S${i}`).join(", ");
    expect(validateJob({ ...valid, skills: eleven }).skills).toBe("Add at most 10 skills.");
    expect(validateJob({ ...valid, skills: "x".repeat(31) }).skills).toBe("Each skill must be under 30 characters.");
  });

  test("limits description and eligibility length", () => {
    expect(validateJob({ ...valid, description: "x".repeat(601) }).description).toMatch(/at most 600/);
    expect(validateJob({ ...valid, eligibility: "x".repeat(201) }).eligibility).toMatch(/at most 200/);
  });
});

describe("validateResumeFile", () => {
  test("accepts PDF and Word files under 2 MB (case-insensitive)", () => {
    expect(validateResumeFile({ name: "cv.pdf", size: 1000 })).toBe("");
    expect(validateResumeFile({ name: "CV.DOCX", size: 1000 })).toBe("");
    expect(validateResumeFile({ name: "cv.doc", size: 2 * 1024 * 1024 })).toBe("");
  });

  test("rejects other file types", () => {
    expect(validateResumeFile({ name: "cv.txt", size: 10 })).toBe("Only PDF or Word documents are accepted.");
    expect(validateResumeFile({ name: "photo.png", size: 10 })).toMatch(/Only PDF or Word/);
  });

  test("rejects files over 2 MB", () => {
    expect(validateResumeFile({ name: "cv.pdf", size: 2 * 1024 * 1024 + 1 })).toBe("File must be under 2 MB.");
  });
});

describe("parseSkills", () => {
  test("splits on commas, trims, drops empty items and duplicates", () => {
    expect(parseSkills("React, Node.js ,, SQL, React")).toEqual(["React", "Node.js", "SQL"]);
  });

  test("returns an empty list for empty text", () => {
    expect(parseSkills("")).toEqual([]);
    expect(parseSkills(" , ,")).toEqual([]);
  });
});
