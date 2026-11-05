import "./LoginView.css";
import { useState } from "react";
import { useSetSession, useToasts } from "@contexts";
import { createSession, isValidEmail, SessionError } from "@services";
import { Button } from "@components/Button";
import { TextField } from "@components/TextField";
const NETWORK_ERROR_MESSAGE = "Could not reach the server. Check your connection and try again.";
export const LoginView = () => {
  const setSession = useSetSession();
  const { addToast, clearToasts } = useToasts();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailInvalid, setEmailInvalid] = useState(false);
  const [passwordInvalid, setPasswordInvalid] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const emailValid = isValidEmail(email);
  const passwordValid = password.length > 0;
  const canSubmit = emailValid && passwordValid && !submitting;
  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit)
      return;
    clearToasts();
    setSubmitting(true);
    try {
      const user = await createSession({ email, password });
      setSession(user);
    }
    catch (error) {
      const message = error instanceof SessionError ? `${error.status}: ${error.message}` : NETWORK_ERROR_MESSAGE;
      addToast("error", message);
      setSubmitting(false);
    }
  };
  return (<form className={"LoginView"} onSubmit={onSubmit}>
    <h1>Sign in</h1>
    <TextField label="Email" type="email" name="email" value={email} disabled={submitting} onChange={(event) => {
      setEmail(event.target.value);
      setEmailInvalid(false);
    }} onFocus={() => setEmailInvalid(false)} onBlur={() => setEmailInvalid(!emailValid)} isValid={emailInvalid ? false : undefined} />
    <TextField label="Password" type="password" name="password" value={password} disabled={submitting} onChange={(event) => {
      setPassword(event.target.value);
      setPasswordInvalid(false);
    }} onFocus={() => setPasswordInvalid(false)} onBlur={() => setPasswordInvalid(!passwordValid)} isValid={passwordInvalid ? false : undefined} />
    <div className="actions">
      <div className="help">
      </div>
      <Button type="submit" disabled={!canSubmit}>
        Sign in
      </Button>
    </div>
  </form>);
};
