import React from "react";
import { act, fireEvent, render } from "@testing-library/react";

import { ToastProvider, useToasts } from "./ToastProvider";

interface TriggerProps {
  variant?: "info" | "error" | "success" | "warning";
  message: string;
  requireDismissal?: boolean;
}

const Trigger = ({
  variant = "info",
  message,
  requireDismissal,
}: TriggerProps) => {
  const { addToast } = useToasts();

  return (
    <button
      onClick={() =>
        addToast(
          variant,
          message,
          requireDismissal === undefined ? undefined : { requireDismissal },
        )
      }
    >
      {`trigger ${message}`}
    </button>
  );
};

const flushToasts = () => {
  act(() => vi.advanceTimersByTime(10000));
  act(() => vi.advanceTimersByTime(1000));
};

describe("<ToastProvider />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("stacks multiple toasts vertically, newest below the previous ones", () => {
    const { getByText, getAllByRole } = render(
      <ToastProvider>
        <Trigger message="first" />
        <Trigger message="second" />
      </ToastProvider>,
    );
    fireEvent.click(getByText("trigger first"));
    fireEvent.click(getByText("trigger second"));
    expect(getAllByRole("alert").map((alert) => alert.textContent)).toEqual([
      "first",
      "second",
    ]);
  });

  it("auto-dismisses info, success, and warning toasts after a few seconds", () => {
    const { getByText, getAllByRole, queryByRole } = render(
      <ToastProvider>
        <Trigger variant="info" message="info" />
        <Trigger variant="success" message="success" />
        <Trigger variant="warning" message="warning" />
      </ToastProvider>,
    );
    fireEvent.click(getByText("trigger info"));
    fireEvent.click(getByText("trigger success"));
    fireEvent.click(getByText("trigger warning"));
    expect(getAllByRole("alert")).toHaveLength(3);
    flushToasts();
    expect(queryByRole("alert")).toBeNull();
  });

  it("keeps error toasts until explicitly dismissed", () => {
    const { getByText, getByRole, queryByRole, getByLabelText } = render(
      <ToastProvider>
        <Trigger variant="error" message="boom" />
      </ToastProvider>,
    );
    fireEvent.click(getByText("trigger boom"));
    flushToasts();
    expect(getByRole("alert").textContent).toBe("boom");
    fireEvent.click(getByLabelText("Close"));
    flushToasts();
    expect(queryByRole("alert")).toBeNull();
  });

  it("keeps any toast that opts into explicit dismissal", () => {
    const { getByText, getByRole } = render(
      <ToastProvider>
        <Trigger variant="info" message="sticky" requireDismissal />
      </ToastProvider>,
    );
    fireEvent.click(getByText("trigger sticky"));
    flushToasts();
    expect(getByRole("alert").textContent).toBe("sticky");
  });
});
