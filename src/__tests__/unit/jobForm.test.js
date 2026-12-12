import { emptyJobForm, jobToFormValues, formValuesToJob } from "../../utils/jobForm.js";

describe("job form helpers", () => {
  const job = {
    id: "x1", title: "Backend Developer", location: "Pune", ctc: 12, experience: 1,
    skills: ["Node.js", "SQL"], type: "Full-time", description: "Build APIs", eligibility: "CGPA 7+",
  };

  test("jobToFormValues turns numbers and skills into text for the inputs", () => {
    expect(jobToFormValues(job)).toEqual({
      title: "Backend Developer", location: "Pune", ctc: "12", experience: "1",
      skills: "Node.js, SQL", type: "Full-time", description: "Build APIs", eligibility: "CGPA 7+",
    });
  });

  test("formValuesToJob turns text back into numbers and a skills array", () => {
    const result = formValuesToJob(jobToFormValues(job));
    expect(result.ctc).toBe(12);
    expect(result.experience).toBe(1);
    expect(result.skills).toEqual(["Node.js", "SQL"]);
  });

  test("formValuesToJob trims text and removes duplicate skills", () => {
    const result = formValuesToJob({ ...emptyJobForm, title: "  Dev  ", location: " Pune ", ctc: "8", skills: "React, React , SQL" });
    expect(result.title).toBe("Dev");
    expect(result.location).toBe("Pune");
    expect(result.skills).toEqual(["React", "SQL"]);
  });

  test("empty description and eligibility get friendly defaults", () => {
    const result = formValuesToJob({ ...emptyJobForm, title: "Dev", location: "Pune", ctc: "8" });
    expect(result.description).toBe("No description provided yet.");
    expect(result.eligibility).toBe("Not specified.");
  });
});
