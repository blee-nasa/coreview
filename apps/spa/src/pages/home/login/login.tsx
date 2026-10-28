// Layout reference: the Rails sign-in page at /users/sign_in.
import { useState } from "react";

import { useSetSession, useToasts } from "@contexts";
import { createSession, isValidEmail, SessionError } from "@services";

import { Button } from "@components/button";
import { Checkbox } from "@components/checkbox";
import { Link } from "@components/link";
import { TextField } from "@components/text-field";

const NETWORK_ERROR_MESSAGE = "Could not reach the server. Check your connection and try again.";

export function Login() {
  const setSession = useSetSession();
  const { addToast, clearToasts } = useToasts();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [emailInvalid, setEmailInvalid] = useState(false);
  const [passwordInvalid, setPasswordInvalid] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const emailValid = isValidEmail(email);
  const passwordValid = password.length > 0;
  const canSubmit = emailValid && passwordValid && !submitting;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    clearToasts();
    setSubmitting(true);
    try {
      const user = await createSession({ email, password, rememberMe });
      setSession(user);
    } catch (error) {
      const message = error instanceof SessionError ? `${error.status}: ${error.message}` : NETWORK_ERROR_MESSAGE;
      addToast("error", message);
      setSubmitting(false);
    }
  }

  return (
    <form className={classes.form} onSubmit={onSubmit}>
      <h1 className={classes.heading}>Sign in</h1>
      <TextField
        label="Email"
        labelEnd={<Link to="/sign-up">Sign up</Link>}
        type="email"
        name="email"
        value={email}
        disabled={submitting}
        onChange={(event) => {
          setEmail(event.target.value);
          setEmailInvalid(false);
        }}
        onFocus={() => setEmailInvalid(false)}
        onBlur={() => setEmailInvalid(!emailValid)}
        isValid={emailInvalid ? false : undefined}
      />
      <TextField
        label="Password"
        labelEnd={<Link to="/forgot-password">Forgot password?</Link>}
        type="password"
        name="password"
        value={password}
        disabled={submitting}
        onChange={(event) => {
          setPassword(event.target.value);
          setPasswordInvalid(false);
        }}
        onFocus={() => setPasswordInvalid(false)}
        onBlur={() => setPasswordInvalid(!passwordValid)}
        isValid={passwordInvalid ? false : undefined}
      />
      <div className={classes.actions}>
        <div className="text-sm">
          <Checkbox
            checked={rememberMe}
            disabled={submitting}
            onChange={(event) => setRememberMe(event.target.checked)}
          >
            Remember me
          </Checkbox>
        </div>
        <Button type="submit" disabled={!canSubmit}>
          Sign in
        </Button>
      </div>
    </form>
  );
}

const classes = {
  form: ["flex", "flex-col", "gap-2", "w-full", "max-w-lg", "mt-8", "font-heading"].join(" "),
  heading: ["text-2xl", "font-normal"].join(" "),
  actions: ["flex", "items-center", "justify-end", "gap-4"].join(" "),
};
