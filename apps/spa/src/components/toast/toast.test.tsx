import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AUTO_DISMISS_MS, Toast } from "./toast";

describe("<Toast />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the default icon for each variant", () => {
    const { container } = render(
      <>
        <Toast>Info</Toast>
        <Toast variant="success">Success</Toast>
        <Toast variant="warning">Warning</Toast>
        <Toast variant="error">Error</Toast>
      </>,
    );
    expect(container.querySelector("svg.lucide-info")).toBeTruthy();
    expect(container.querySelector("svg.lucide-circle-check")).toBeTruthy();
    expect(container.querySelector("svg.lucide-triangle-alert")).toBeTruthy();
    expect(container.querySelector("svg.lucide-circle-x")).toBeTruthy();
  });

  it("renders the icon prop in place of the variant's default icon", () => {
    const { container } = render(
      <Toast icon={<span data-testid="custom-icon" />}>Hello</Toast>,
    );
    expect(screen.getByTestId("custom-icon")).toBeTruthy();
    expect(container.querySelector("svg.lucide-info")).toBeNull();
  });

  it("fires onDismiss when the dismiss control is clicked", () => {
    const onDismiss = vi.fn();
    render(<Toast onDismiss={onDismiss}>Hello</Toast>);
    fireEvent.click(screen.getByRole("button", { name: /close/i }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("fires onDismiss on its own after the auto-dismiss delay when not persistent", () => {
    const onDismiss = vi.fn();
    render(<Toast onDismiss={onDismiss}>Hello</Toast>);
    act(() => vi.advanceTimersByTime(AUTO_DISMISS_MS - 1));
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("does not fire onDismiss on its own when persistent", () => {
    const onDismiss = vi.fn();
    render(
      <Toast onDismiss={onDismiss} persistent>
        Hello
      </Toast>,
    );
    act(() => vi.advanceTimersByTime(AUTO_DISMISS_MS * 2));
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("treats error and warning toasts as persistent by default", () => {
    const onError = vi.fn();
    const onWarning = vi.fn();
    render(
      <>
        <Toast variant="error" onDismiss={onError}>
          Error
        </Toast>
        <Toast variant="warning" onDismiss={onWarning}>
          Warning
        </Toast>
      </>,
    );
    act(() => vi.advanceTimersByTime(AUTO_DISMISS_MS * 2));
    expect(onError).not.toHaveBeenCalled();
    expect(onWarning).not.toHaveBeenCalled();
  });

  it("auto-dismisses an error toast when persistent is explicitly false", () => {
    const onDismiss = vi.fn();
    render(
      <Toast variant="error" persistent={false} onDismiss={onDismiss}>
        Error
      </Toast>,
    );
    act(() => vi.advanceTimersByTime(AUTO_DISMISS_MS));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
