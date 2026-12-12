import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TextField from "../../components/TextField.jsx";

describe("TextField (reusable form field)", () => {
  test("connects the label to the input", () => {
    render(<TextField label="Full name" name="name" value="" onChange={() => {}} />);
    expect(screen.getByLabelText("Full name")).toBeInTheDocument();
  });

  test("shows the typed value and reports changes", async () => {
    const onChange = jest.fn();
    render(<TextField label="Full name" name="name" value="Pri" onChange={onChange} />);
    const input = screen.getByLabelText("Full name");
    expect(input).toHaveValue("Pri");
    await userEvent.type(input, "y");
    expect(onChange).toHaveBeenCalled();
  });

  test("without an error: no alert and aria-invalid is false", () => {
    render(<TextField label="Branch" name="branch" value="" onChange={() => {}} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Branch")).toHaveAttribute("aria-invalid", "false");
  });

  test("with an error: shows the message as an alert and marks the input invalid", () => {
    render(<TextField label="Branch" name="branch" value="" onChange={() => {}} error="Branch is required." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Branch is required.");
    expect(screen.getByLabelText("Branch")).toHaveAttribute("aria-invalid", "true");
  });

  test("can render a select with options and a textarea", () => {
    render(
      <>
        <TextField as="select" label="Job type" name="type" value="Internship" onChange={() => {}}>
          <option>Full-time</option>
          <option>Internship</option>
        </TextField>
        <TextField as="textarea" label="Description" name="description" value="Hello" onChange={() => {}} />
      </>
    );
    expect(screen.getByLabelText("Job type")).toHaveValue("Internship");
    expect(screen.getByLabelText("Description").tagName).toBe("TEXTAREA");
  });
});
