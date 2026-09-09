import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider, TRANSITION_MS, useToasts } from "./toast";

function Consumer() {
  const { addToast, clearToasts } = useToasts();
  return (
    <>
      <button onClick={() => addToast("info", "First")}>add first</button>
      <button onClick={() => addToast("error", "Second")}>add second</button>
      <button onClick={clearToasts}>clear</button>
    </>
  );
}

function renderProvider() {
  return render(
    <ToastProvider>
      <Consumer />
    </ToastProvider>,
  );
}

function settle() {
  act(() => vi.advanceTimersByTime(TRANSITION_MS));
}

describe("<ToastProvider />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("useToasts", () => {
    describe("addToast", () => {
      it("shows a toast with the given message and variant", () => {
        const { container } = renderProvider();
        fireEvent.click(screen.getByText("add second"));
        const alert = screen.getByRole("alert");
        expect(alert.textContent).toContain("Second");
        expect(container.querySelector("svg.lucide-circle-x")).toBeTruthy();
      });

      it("stacks toasts in the order they were added", () => {
        renderProvider();
        fireEvent.click(screen.getByText("add first"));
        fireEvent.click(screen.getByText("add second"));
        const alerts = screen.getAllByRole("alert");
        expect(alerts.map((alert) => alert.textContent)).toEqual([
          expect.stringContaining("First"),
          expect.stringContaining("Second"),
        ]);
      });

      it("removes only the dismissed toast when several are shown", () => {
        renderProvider();
        fireEvent.click(screen.getByText("add first"));
        fireEvent.click(screen.getByText("add second"));
        fireEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);
        settle();
        const alerts = screen.getAllByRole("alert");
        expect(alerts).toHaveLength(1);
        expect(alerts[0].textContent).toContain("Second");
      });

      it("keeps the toast in the DOM while its exit transition plays", () => {
        renderProvider();
        fireEvent.click(screen.getByText("add second"));
        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.queryByRole("alert")).toBeTruthy();
        settle();
        expect(screen.queryByRole("alert")).toBeNull();
      });
    });

    describe("clearToasts", () => {
      it("removes every toast at once", () => {
        renderProvider();
        fireEvent.click(screen.getByText("add first"));
        fireEvent.click(screen.getByText("add second"));
        fireEvent.click(screen.getByText("clear"));
        settle();
        expect(screen.queryAllByRole("alert")).toHaveLength(0);
      });
    });
  });
});
