import "./LoginView.css";
import { useState } from "react";
import { useSetSession, useToasts } from "@contexts";
import { createSession, isValidEmail, SessionError } from "@services";
import { Button } from "@components/Button";
import { TextField } from "@components/TextField";
import HOME_CONFIG from "../HomePage.json";

const LOGIN_CONFIG = HOME_CONFIG.LOGIN;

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
  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    if (!emailValid || !passwordValid) {
      setEmailInvalid(!emailValid);
      setPasswordInvalid(!passwordValid);
      return;
    }
    clearToasts();
    setSubmitting(true);
    try {
      const user = await createSession({ email, password });
      setSession(user);
    }
    catch (error) {
      const message = error instanceof SessionError ? `${error.status}: ${error.message}` : LOGIN_CONFIG.NETWORK_ERROR;
      addToast("error", message);
      setSubmitting(false);
    }
  };
  return (
    <form className={"LoginView"} onSubmit={onSubmit} noValidate>
      <h1>{LOGIN_CONFIG.TITLE}</h1>
      <TextField
        label={LOGIN_CONFIG.EMAIL}
        type="email"
        name="email"
        value={email}
        required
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
        label={LOGIN_CONFIG.PASSWORD}
        type="password"
        name="password"
        value={password}
        required
        disabled={submitting}
        onChange={(event) => {
          setPassword(event.target.value);
          setPasswordInvalid(false);
        }}
        onFocus={() => setPasswordInvalid(false)}
        onBlur={() => setPasswordInvalid(!passwordValid)}
        isValid={passwordInvalid ? false : undefined}
      />
      <div className="actions">
        <div className="help">
        </div>
        <Button type="submit" disabled={submitting}>
          {LOGIN_CONFIG.SUBMIT}
        </Button>
      </div>
    </form>
  );
};
