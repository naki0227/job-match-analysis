import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { AnalyzeScreen } from "../src/features/analysis/AnalyzeScreen";
import { createQueryWrapper } from "./render-with-query";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function setup(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: reduce && query === "(prefers-reduced-motion: reduce)",
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    cb(0);
    return 0;
  });
  const scroll = vi.fn();
  Element.prototype.scrollIntoView = scroll;
  render(
    <AnalyzeScreen
      state={{ kind: "submitting", url: "https://jobs.example.com/1" }}
      onSubmit={vi.fn()}
      getAccessToken={() => Promise.resolve("token")}
      onEditProfile={vi.fn()}
    />,
    { wrapper: createQueryWrapper() },
  );
  return scroll;
}

test("reveals the status with a smooth scroll by default", () => {
  const scroll = setup(false);
  expect(scroll).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
});

test("jumps without animation when the user prefers reduced motion", () => {
  const scroll = setup(true);
  expect(scroll).toHaveBeenCalledWith({ behavior: "auto", block: "start" });
});
