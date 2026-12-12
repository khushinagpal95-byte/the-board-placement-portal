import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Modal from "../../components/Modal.jsx";
import ConfirmModal from "../../components/ConfirmModal.jsx";
import Toast from "../../components/Toast.jsx";

describe("Modal", () => {
  test("renders an accessible dialog with its title and content", () => {
    render(<Modal title="Hello" onClose={() => {}}><p>Body text</p></Modal>);
    expect(screen.getByRole("dialog", { name: "Hello" })).toBeInTheDocument();
    expect(screen.getByText("Body text")).toBeInTheDocument();
  });

  test("closes when Escape is pressed", async () => {
    const onClose = jest.fn();
    render(<Modal title="Hello" onClose={onClose}>x</Modal>);
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("closes on a click outside the box, but not on a click inside it", async () => {
    const onClose = jest.fn();
    render(<Modal title="Hello" onClose={onClose}><p>Inside</p></Modal>);
    await userEvent.click(screen.getByText("Inside"));
    expect(onClose).not.toHaveBeenCalled();
    // the dark background is the parent of the dialog
    await userEvent.click(screen.getByRole("dialog").parentElement);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("ConfirmModal", () => {
  test("shows the message and calls onConfirm / onCancel", async () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    render(<ConfirmModal title="Delete?" message="This cannot be undone." confirmLabel="Delete" onConfirm={onConfirm} onCancel={onCancel} />);
    expect(screen.getByText("This cannot be undone.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe("Toast", () => {
  test("renders nothing without a message", () => {
    const { container } = render(<Toast toast={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  test("shows the message as a status", () => {
    render(<Toast toast="Saved" />);
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
  });
});
