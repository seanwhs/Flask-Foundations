import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import "fake-indexeddb/auto";
import { afterEach, beforeAll } from "vitest";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

beforeAll(() => {
  // jsdom lacks IndexedDB; fake-indexeddb/auto provides a full in-memory mock
  // so the uploader round-trip tests run deterministically.
});
