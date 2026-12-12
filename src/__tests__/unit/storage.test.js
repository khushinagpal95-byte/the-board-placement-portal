import { loadFromStorage, saveToStorage, removeFromStorage } from "../../utils/storage.js";

describe("safe localStorage helpers", () => {
  afterEach(() => jest.restoreAllMocks());

  test("saves and loads a value", () => {
    saveToStorage("k", { a: 1, list: [1, 2] });
    expect(loadFromStorage("k", null)).toEqual({ a: 1, list: [1, 2] });
  });

  test("returns the fallback when nothing is stored", () => {
    expect(loadFromStorage("missing", "fallback")).toBe("fallback");
  });

  test("returns the fallback when the stored text is broken JSON", () => {
    localStorage.setItem("broken", "{not json");
    expect(loadFromStorage("broken", "fallback")).toBe("fallback");
  });

  test("does not crash when storage is blocked while reading", () => {
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(loadFromStorage("k", "fallback")).toBe("fallback");
  });

  test("does not crash when storage is full or blocked while saving", () => {
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("quota exceeded"); });
    expect(() => saveToStorage("k", 1)).not.toThrow();
  });

  test("removeFromStorage deletes a key", () => {
    saveToStorage("k", 1);
    removeFromStorage("k");
    expect(loadFromStorage("k", "gone")).toBe("gone");
  });
});
