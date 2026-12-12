// Runs before every test file.
import "@testing-library/jest-dom";

// React Router prints "Future Flag Warning" messages that only matter for a future upgrade.
// We hide those so test output stays readable; every other warning is still shown.
const originalWarn = console.warn;
beforeAll(() => {
  jest.spyOn(console, "warn").mockImplementation((...args) => {
    if (typeof args[0] === "string" && args[0].includes("React Router Future Flag Warning")) return;
    originalWarn(...args);
  });
});
afterAll(() => {
  console.warn.mockRestore?.();
});

// Every test starts with an empty "browser storage" so tests cannot affect each other.
beforeEach(() => {
  localStorage.clear();
});
