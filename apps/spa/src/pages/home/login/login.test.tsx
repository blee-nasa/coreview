import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { useSetSession, useToasts } from "@contexts";
import { createSession, SessionError } from "@services";
import { userFixture } from "@fixtures";
import { Login } from "./login";

vi.mock("@contexts", () => ({ useSetSession: vi.fn(), useToasts: vi.fn() }));
vi.mock("@services", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@services")>()),
  createSession: vi.fn(),
}));

const addToast = vi.fn();
const clearToasts = vi.fn();
const setSession = vi.fn();

function renderLogin() {
  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>,
  );
  return {
    email: screen.getByLabelText("Email") as HTMLInputElement,
    password: screen.getByLabelText("Password") as HTMLInputElement,
    rememberMe: screen.getByLabelText("Remember me") as HTMLInputElement,
    submit: screen.getByRole("button", { name: "Sign in" }) as HTMLButtonElement,
  };
}

function fillValidForm(fields: ReturnType<typeof renderLogin>) {
  fireEvent.change(fields.email, { target: { value: "user@example.com" } });
  fireEvent.change(fields.password, { target: { value: "secret" } });
  fireEvent.click(fields.rememberMe);
}

describe("<Login />", () => {
  beforeEach(() => {
    addToast.mockReset();
    clearToasts.mockReset();
    setSession.mockReset();
    vi.mocked(createSession).mockReset();
    vi.mocked(useSetSession).mockReturnValue(setSession);
    vi.mocked(useToasts).mockReturnValue({ addToast, clearToasts });
  });

  it("links to the sign-up and forgot-password pages from the field label rows", () => {
    renderLogin();

    expect(screen.getByRole("link", { name: "Sign up" }).getAttribute("href")).toBe("/sign-up");
    expect(screen.getByRole("link", { name: "Forgot password?" }).getAttribute("href")).toBe("/forgot-password");
  });

  it("disables the sign-in button until the email is valid and a password is entered", () => {
    const { email, password, submit } = renderLogin();
    expect(submit.disabled).toBe(true);

    fireEvent.change(email, { target: { value: "user@example.com" } });
    expect(submit.disabled).toBe(true);

    fireEvent.change(password, { target: { value: "x" } });
    expect(submit.disabled).toBe(false);

    fireEvent.change(email, { target: { value: "not-an-email" } });
    expect(submit.disabled).toBe(true);
  });

  it("does not mark either field invalid before it has been blurred", () => {
    const { email, password } = renderLogin();
    fireEvent.change(email, { target: { value: "nope" } });

    expect(email.getAttribute("aria-invalid")).toBeNull();
    expect(password.getAttribute("aria-invalid")).toBeNull();
  });

  it("marks the email invalid on blur when it is not a valid address", () => {
    const { email } = renderLogin();
    fireEvent.change(email, { target: { value: "nope" } });
    fireEvent.blur(email);
    expect(email.getAttribute("aria-invalid")).toBe("true");

    fireEvent.change(email, { target: { value: "user@example.com" } });
    expect(email.getAttribute("aria-invalid")).toBeNull();
  });

  it("marks the password invalid on blur when it is empty", () => {
    const { password } = renderLogin();
    fireEvent.blur(password);
    expect(password.getAttribute("aria-invalid")).toBe("true");

    fireEvent.change(password, { target: { value: "x" } });
    expect(password.getAttribute("aria-invalid")).toBeNull();
  });

  it("clears the invalid state when a field regains focus", () => {
    const { email, password } = renderLogin();
    fireEvent.change(email, { target: { value: "nope" } });
    fireEvent.blur(email);
    fireEvent.blur(password);
    expect(email.getAttribute("aria-invalid")).toBe("true");
    expect(password.getAttribute("aria-invalid")).toBe("true");

    fireEvent.focus(email);
    expect(email.getAttribute("aria-invalid")).toBeNull();
    fireEvent.focus(password);
    expect(password.getAttribute("aria-invalid")).toBeNull();
  });

  it("posts the email, password, and remember-me choice on submit", () => {
    vi.mocked(createSession).mockReturnValue(new Promise(() => {}));
    const fields = renderLogin();
    fillValidForm(fields);

    fireEvent.click(fields.submit);
    expect(createSession).toHaveBeenCalledWith({
      email: "user@example.com",
      password: "secret",
      rememberMe: true,
    });
  });

  it("disables the fields, checkbox, and button while the request is in flight", () => {
    vi.mocked(createSession).mockReturnValue(new Promise(() => {}));
    const fields = renderLogin();
    fillValidForm(fields);

    fireEvent.click(fields.submit);
    expect(fields.email.disabled).toBe(true);
    expect(fields.password.disabled).toBe(true);
    expect(fields.rememberMe.disabled).toBe(true);
    expect(fields.submit.disabled).toBe(true);
  });

  it("shows an error toast with the status and message and re-enables the form on a rejected sign-in", async () => {
    vi.mocked(createSession).mockRejectedValue(new SessionError(401, "Invalid email or password."));
    const fields = renderLogin();
    fillValidForm(fields);

    await act(async () => {
      fireEvent.click(fields.submit);
    });
    expect(addToast).toHaveBeenCalledWith("error", "401: Invalid email or password.");
    expect(fields.email.disabled).toBe(false);
    expect(fields.submit.disabled).toBe(false);
    expect(setSession).not.toHaveBeenCalled();
  });

  it("shows an error toast and re-enables the form when the request never reaches the server", async () => {
    vi.mocked(createSession).mockRejectedValue(new TypeError("Failed to fetch"));
    const fields = renderLogin();
    fillValidForm(fields);

    await act(async () => {
      fireEvent.click(fields.submit);
    });
    expect(addToast).toHaveBeenCalledWith("error", "Could not reach the server. Check your connection and try again.");
    expect(fields.email.disabled).toBe(false);
    expect(setSession).not.toHaveBeenCalled();
  });

  it("sets the session on a successful sign-in without a toast", async () => {
    vi.mocked(createSession).mockResolvedValue(userFixture);
    const fields = renderLogin();
    fillValidForm(fields);

    await act(async () => {
      fireEvent.click(fields.submit);
    });
    expect(setSession).toHaveBeenCalledWith(userFixture);
    expect(addToast).not.toHaveBeenCalled();
  });

  it("keeps the form disabled after a successful sign-in while the redirect happens", async () => {
    vi.mocked(createSession).mockResolvedValue(userFixture);
    const fields = renderLogin();
    fillValidForm(fields);

    await act(async () => {
      fireEvent.click(fields.submit);
    });
    expect(fields.email.disabled).toBe(true);
    expect(fields.submit.disabled).toBe(true);
  });

  it("clears existing toasts when the form is submitted", () => {
    vi.mocked(createSession).mockReturnValue(new Promise(() => {}));
    const fields = renderLogin();
    fillValidForm(fields);

    fireEvent.click(fields.submit);
    expect(clearToasts).toHaveBeenCalledTimes(1);
  });
});
